/**
 * DAL — Admin Repository.
 * Aggregates global platform data for the admin dashboard.
 */

class AdminRepository {
    constructor(prisma) {
        this.prisma = prisma;
    }

    /**
     * Get global counts for the stat cards.
     */
    async getGlobalStats() {
        const [userCount, courseCount, classroomCount, quizCount] = await Promise.all([
            this.prisma.user.count(),
            this.prisma.course.count(),
            this.prisma.classroom.count(),
            this.prisma.progress.count({ where: { score: { not: null } } }),
        ]);

        return {
            users: userCount,
            courses: courseCount,
            classrooms: classroomCount,
            quizzesTaken: quizCount,
        };
    }

    /**
     * Get user distribution by role for the Pie Chart.
     */
    async getUserDistribution() {
        const distribution = await this.prisma.user.groupBy({
            by: ['role'],
            _count: { _all: true },
        });

        // Format for Recharts: [{ name: 'Students', value: 10 }, ...]
        const roleLabels = {
            STUDENT: 'Students',
            TEACHER: 'Teachers',
            ADMIN: 'Admins',
        };

        return distribution.map(d => ({
            name: roleLabels[d.role] || d.role,
            value: d._count._all,
        }));
    }

    /**
     * Get average performance by subject for the Bar Chart.
     */
    async getSubjectPerformance() {
        const performance = await this.prisma.progress.findMany({
            where: { score: { not: null } },
            include: {
                module: {
                    include: {
                        course: { select: { subject: true } }
                    }
                }
            }
        });

        // Group by subject and calculate average
        const subjectMap = {};
        performance.forEach(p => {
            const subject = p.module.course.subject;
            if (!subjectMap[subject]) {
                subjectMap[subject] = { total: 0, count: 0 };
            }
            subjectMap[subject].total += p.score;
            subjectMap[subject].count += 1;
        });

        return Object.keys(subjectMap).map(subject => ({
            name: subject,
            score: Math.round(subjectMap[subject].total / subjectMap[subject].count),
        }));
    }

    /**
     * Get list of all users with their XP and Level for the management table.
     */
    async getAllUsersDetailed() {
        return this.prisma.user.findMany({
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                xp: true,
                level: true,
                createdAt: true,
            },
        });
    }

    /**
     * Get deeper insights for the monitoring dashboard.
     */
    async getPlatformInsights() {
        const fourteenDaysAgo = new Date();
        fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

        // 1. Registration Trends (Last 14 days)
        const registrations = await this.prisma.user.findMany({
            where: { createdAt: { gte: fourteenDaysAgo } },
            select: { createdAt: true },
        });

        const regMap = {};
        for (let i = 0; i < 14; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            regMap[date.toISOString().split('T')[0]] = 0;
        }

        registrations.forEach(r => {
            const day = r.createdAt.toISOString().split('T')[0];
            if (regMap[day] !== undefined) regMap[day]++;
        });

        const registrationTrends = Object.keys(regMap).sort().map(day => ({
            date: day,
            count: regMap[day]
        }));

        // 2. Top Classrooms by Member Count
        const topClassrooms = await this.prisma.classroom.findMany({
            take: 5,
            include: {
                _count: { select: { members: true } },
                teacher: { select: { name: true } }
            },
            orderBy: {
                members: { _count: 'desc' }
            }
        });

        const formattedTopClassrooms = topClassrooms.map(c => ({
            id: c.id,
            name: c.name,
            members: c._count.members,
            teacher: c.teacher?.name || 'Unknown'
        }));

        // 3. Activity Trends (Quiz completions in last 14 days)
        const activity = await this.prisma.progress.findMany({
            where: { updatedAt: { gte: fourteenDaysAgo }, completed: true },
            select: { updatedAt: true },
        });

        const actMap = {};
        for (let i = 0; i < 14; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            actMap[date.toISOString().split('T')[0]] = 0;
        }

        activity.forEach(a => {
            const day = a.updatedAt.toISOString().split('T')[0];
            if (actMap[day] !== undefined) actMap[day]++;
        });

        const activityTrends = Object.keys(actMap).sort().map(day => ({
            date: day,
            count: actMap[day]
        }));

        return {
            registrationTrends,
            topClassrooms: formattedTopClassrooms,
            activityTrends,
        };
    }

    /**
     * Delete a user and clean up their associations.
     * Note: Prisma cascades handle some, but we ensure thoroughness.
     */
    async deleteUser(userId) {
        const id = parseInt(userId, 10);

        // First verify the user exists to give a clean error message
        const user = await this.prisma.user.findUnique({ where: { id } });
        if (!user) {
            throw new Error(`User with ID ${id} not found.`);
        }

        return this.prisma.$transaction(async (tx) => {
            // 1. Delete all progress records
            await tx.progress.deleteMany({ where: { userId: id } });

            // 2. Delete all course enrollments
            await tx.enrollment.deleteMany({ where: { userId: id } });

            // 3. Delete all user achievements
            await tx.userAchievement.deleteMany({ where: { userId: id } });

            // 4. Delete posts written by this user in any classroom
            await tx.classroomPost.deleteMany({ where: { authorId: id } });

            // 5. Delete classroom memberships (student joining classrooms)
            await tx.classroomMember.deleteMany({ where: { userId: id } });

            // 6. For classrooms owned by this user (teacher), delete their
            //    posts and members first, then the classrooms themselves.
            //    (Classroom model has no DB-level cascade on teacherId)
            const ownedClassrooms = await tx.classroom.findMany({
                where: { teacherId: id },
                select: { id: true },
            });
            const ownedIds = ownedClassrooms.map(c => c.id);

            if (ownedIds.length > 0) {
                await tx.classroomPost.deleteMany({ where: { classroomId: { in: ownedIds } } });
                await tx.classroomMember.deleteMany({ where: { classroomId: { in: ownedIds } } });
                await tx.classroom.deleteMany({ where: { teacherId: id } });
            }

            // 7. Finally delete the user
            return tx.user.delete({ where: { id } });
        });
    }
}

module.exports = AdminRepository;
