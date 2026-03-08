/**
 * DAL — Classroom Repository.
 * Handles Prisma operations for Classroom, ClassroomMember, and ClassroomPost.
 */

class ClassroomRepository {
    constructor(prisma) {
        this.prisma = prisma;
    }

    async create(data) {
        const { name, code, teacherId, courseId, customCourse } = data;
        return this.prisma.classroom.create({
            data: {
                name,
                code,
                customCourse: customCourse || null,
                teacher: { connect: { id: teacherId } },
                ...(courseId ? { course: { connect: { id: courseId } } } : {}),
            },
            include: { course: true },
        });
    }

    async findByCode(code) {
        return this.prisma.classroom.findUnique({
            where: { code },
            include: {
                course: true,
                _count: { select: { members: true } },
            },
        });
    }

    async findById(id) {
        return this.prisma.classroom.findUnique({
            where: { id },
            include: {
                course: {
                    include: {
                        modules: { where: { type: 'QUIZ' }, select: { id: true, title: true, type: true, xpReward: true, content: true } },
                    },
                },
                teacher: { select: { id: true, name: true } },
                members: {
                    include: {
                        user: { select: { id: true, name: true, xp: true, level: true, avatarUrl: true } },
                    },
                },
            },
        });
    }

    async addMember(userId, classroomId) {
        return this.prisma.classroomMember.create({
            data: { userId, classroomId },
        });
    }

    async findMember(userId, classroomId) {
        return this.prisma.classroomMember.findUnique({
            where: { userId_classroomId: { userId, classroomId } },
        });
    }

    async findUserClassrooms(userId) {
        return this.prisma.classroomMember.findMany({
            where: { userId },
            include: {
                classroom: {
                    include: {
                        course: true,
                        _count: { select: { members: true } },
                    },
                },
            },
        });
    }

    async findTeacherClassrooms(teacherId) {
        return this.prisma.classroom.findMany({
            where: { teacherId },
            include: {
                course: true,
                _count: { select: { members: true } },
            },
        });
    }

    /**
     * Returns teacher dashboard data: classrooms with course info, member counts,
     * and per-classroom average score from student progress.
     */
    async getTeacherDashboardData(teacherId) {
        const classrooms = await this.prisma.classroom.findMany({
            where: { teacherId },
            include: {
                course: {
                    include: {
                        modules: {
                            select: { id: true },
                        },
                    },
                },
                members: {
                    include: {
                        user: {
                            select: { id: true, name: true, xp: true, level: true },
                        },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        // For each classroom, compute average score from student progress on course modules
        const enriched = await Promise.all(
            classrooms.map(async (cls) => {
                const moduleIds = cls.course?.modules?.map((m) => m.id) || [];
                const studentIds = cls.members?.map((m) => m.user?.id) || [];

                let avgScore = 0;
                if (moduleIds.length > 0 && studentIds.length > 0) {
                    const result = await this.prisma.progress.aggregate({
                        where: {
                            moduleId: { in: moduleIds },
                            userId: { in: studentIds },
                            score: { not: null },
                        },
                        _avg: { score: true },
                    });
                    avgScore = Math.round(result._avg.score || 0);
                }

                return {
                    id: cls.id,
                    name: cls.name,
                    code: cls.code,
                    createdAt: cls.createdAt,
                    course: cls.course
                        ? { id: cls.course.id, title: cls.course.title, subject: cls.course.subject }
                        : { id: 0, title: cls.customCourse || 'Custom Course', subject: 'General' },
                    customCourse: cls.customCourse,
                    studentCount: cls.members?.length || 0,
                    avgScore,
                };
            })
        );

        return enriched;
    }

    async createPost(data) {
        return this.prisma.classroomPost.create({ data });
    }

    async findPosts(classroomId, limit = 20) {
        return this.prisma.classroomPost.findMany({
            where: { classroomId },
            orderBy: { createdAt: 'desc' },
            take: limit,
            include: {
                author: { select: { id: true, name: true, avatarUrl: true } },
            },
        });
    }

    async removeMember(userId, classroomId) {
        return this.prisma.classroomMember.deleteMany({
            where: { userId, classroomId },
        });
    }

    async deleteClassroom(classroomId) {
        // Cascade: delete posts, members, then classroom
        await this.prisma.classroomPost.deleteMany({ where: { classroomId } });
        await this.prisma.classroomMember.deleteMany({ where: { classroomId } });
        return this.prisma.classroom.delete({ where: { id: classroomId } });
    }
}

module.exports = ClassroomRepository;
