/**
 * DAL — Course Repository.
 * Handles all Prisma operations for Course and Module models.
 */

class CourseRepository {
    constructor(prisma) {
        this.prisma = prisma;
    }

    async findModuleById(moduleId) {
        return this.prisma.module.findUnique({
            where: { id: moduleId },
            include: { course: { select: { id: true, title: true } } },
        });
    }

    async create(data) {
        return this.prisma.course.create({ data });
    }

    async findById(id) {
        return this.prisma.course.findUnique({
            where: { id },
            include: {
                modules: { orderBy: { orderIndex: 'asc' } },
                _count: { select: { enrollments: true } },
            },
        });
    }

    async findAll(filters = {}) {
        const where = {};
        if (filters.subject) where.subject = filters.subject;
        if (filters.grade) where.grade = filters.grade;

        return this.prisma.course.findMany({
            where,
            include: {
                _count: { select: { enrollments: true, modules: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async createModule(data) {
        return this.prisma.module.create({ data });
    }

    async updateModule(id, data) {
        return this.prisma.module.update({ where: { id }, data });
    }

    async deleteModule(id) {
        return this.prisma.module.delete({ where: { id } });
    }

    async findModuleById(id) {
        return this.prisma.module.findUnique({
            where: { id },
            include: { course: true },
        });
    }

    async enrollUser(userId, courseId) {
        return this.prisma.enrollment.create({
            data: { userId, courseId },
        });
    }

    async findEnrollment(userId, courseId) {
        return this.prisma.enrollment.findUnique({
            where: { userId_courseId: { userId, courseId } },
        });
    }

    async findUserCourses(userId) {
        const enrollments = await this.prisma.enrollment.findMany({
            where: { userId },
            include: {
                course: {
                    include: {
                        modules: { orderBy: { orderIndex: 'asc' } },
                        _count: { select: { modules: true, enrollments: true } },
                    },
                },
            },
        });
        return enrollments.map(e => e.course);
    }
}

module.exports = CourseRepository;
