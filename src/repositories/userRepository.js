/**
 * DAL — User Repository.
 * Handles all Prisma operations for the User model.
 */

class UserRepository {
    constructor(prisma) {
        this.prisma = prisma;
    }

    async create(data) {
        return this.prisma.user.create({ data });
    }

    async findById(id) {
        return this.prisma.user.findUnique({
            where: { id },
            include: {
                achievements: { include: { achievement: true } },
            },
        });
    }

    async findByFirebaseUid(firebaseUid) {
        return this.prisma.user.findUnique({
            where: { firebaseUid },
        });
    }

    async findByEmail(email) {
        return this.prisma.user.findUnique({ where: { email } });
    }

    async updateXP(id, xp, level, title) {
        return this.prisma.user.update({
            where: { id },
            data: { xp, level, title },
        });
    }

    async findAll() {
        return this.prisma.user.findMany({
            orderBy: { xp: 'desc' },
        });
    }

    async findLeaderboard(limit = 10) {
        return this.prisma.user.findMany({
            where: { role: 'STUDENT' },
            orderBy: { xp: 'desc' },
            take: limit,
            select: {
                id: true,
                name: true,
                xp: true,
                level: true,
                title: true,
                avatarUrl: true,
            },
        });
    }
}

module.exports = UserRepository;
