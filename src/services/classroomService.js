/**
 * BLL — Classroom Service.
 * Handles classroom creation, joining by code, and stream posts.
 */

const AppError = require('../utils/AppError');
const crypto = require('crypto');

class ClassroomService {
    constructor(classroomRepository, courseRepository) {
        this.classroomRepository = classroomRepository;
        this.courseRepository = courseRepository;
    }

    async createClassroom(teacherId, data) {
        const { name, courseId, customCourse } = data;

        if (!name) {
            throw new AppError('Classroom name is required.', 400);
        }
        if (!courseId && !customCourse) {
            throw new AppError('Either a platform course or a custom course name is required.', 400);
        }

        // Only validate platform course if courseId provided
        if (courseId) {
            const course = await this.courseRepository.findById(parseInt(courseId));
            if (!course) {
                throw new AppError('Course not found', 404);
            }
        }

        // Generate a unique 6-character classroom code
        const code = crypto.randomBytes(3).toString('hex').toUpperCase();

        return this.classroomRepository.create({
            name,
            code,
            teacherId,
            ...(courseId ? { courseId: parseInt(courseId) } : {}),
            ...(customCourse ? { customCourse } : {}),
        });
    }

    async joinClassroom(userId, classroomCode) {
        const classroom = await this.classroomRepository.findByCode(classroomCode);
        if (!classroom) {
            throw new AppError('Classroom not found. Check your code.', 404);
        }

        const existingMember = await this.classroomRepository.findMember(userId, classroom.id);
        if (existingMember) {
            throw new AppError('Already a member of this classroom', 400);
        }

        await this.classroomRepository.addMember(userId, classroom.id);

        // Also enroll in the course if not already
        const enrollment = await this.courseRepository.findEnrollment(userId, classroom.courseId);
        if (!enrollment) {
            await this.courseRepository.enrollUser(userId, classroom.courseId);
        }

        return classroom;
    }

    async getClassroom(classroomId) {
        const classroom = await this.classroomRepository.findById(classroomId);
        if (!classroom) {
            throw new AppError('Classroom not found', 404);
        }
        return classroom;
    }

    async getStudentClassrooms(userId) {
        const memberships = await this.classroomRepository.findUserClassrooms(userId);
        // Flatten: return the classroom objects directly, not ClassroomMember records
        return memberships.map(m => m.classroom);
    }

    async getTeacherClassrooms(teacherId) {
        return this.classroomRepository.findTeacherClassrooms(teacherId);
    }

    /**
     * Returns aggregated teacher dashboard data:
     * classrooms list with stats + summary totals.
     */
    async getTeacherDashboardData(teacherId) {
        const classrooms = await this.classroomRepository.getTeacherDashboardData(teacherId);

        const totalStudents = classrooms.reduce((sum, c) => sum + c.studentCount, 0);

        // Performance data for chart (per-classroom average scores)
        const performance = classrooms
            .filter((c) => c.avgScore > 0)
            .map((c) => ({ name: c.name, score: c.avgScore }));

        return {
            classrooms,
            stats: {
                totalClassrooms: classrooms.length,
                totalStudents,
            },
            performance,
        };
    }

    async createPost(classroomId, authorId, data) {
        const classroom = await this.classroomRepository.findById(classroomId);
        if (!classroom) {
            throw new AppError('Classroom not found', 404);
        }

        return this.classroomRepository.createPost({
            classroomId,
            authorId,
            content: data.content,
            attachments: data.attachments || null,
        });
    }

    // Student leaves a classroom
    async leaveClassroom(userId, classroomId) {
        const classroom = await this.classroomRepository.findById(classroomId);
        if (!classroom) throw new AppError('Classroom not found', 404);
        const member = await this.classroomRepository.findMember(userId, classroomId);
        if (!member) throw new AppError('Not a member of this classroom', 400);
        return this.classroomRepository.removeMember(userId, classroomId);
    }

    // Teacher removes a specific student from classroom
    async removeMember(teacherId, classroomId, targetUserId) {
        const classroom = await this.classroomRepository.findById(classroomId);
        if (!classroom) throw new AppError('Classroom not found', 404);
        if (classroom.teacherId !== teacherId) throw new AppError('Not authorized', 403);
        const member = await this.classroomRepository.findMember(targetUserId, classroomId);
        if (!member) throw new AppError('User is not a member of this classroom', 404);
        return this.classroomRepository.removeMember(targetUserId, classroomId);
    }

    // Teacher deletes a classroom entirely
    async deleteClassroom(teacherId, classroomId) {
        const classroom = await this.classroomRepository.findById(classroomId);
        if (!classroom) throw new AppError('Classroom not found', 404);
        if (classroom.teacherId !== teacherId) throw new AppError('Not authorized', 403);
        return this.classroomRepository.deleteClassroom(classroomId);
    }

    async getPosts(classroomId) {
        return this.classroomRepository.findPosts(classroomId);
    }
}

module.exports = ClassroomService;
