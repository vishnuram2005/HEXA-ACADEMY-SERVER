/**
 * Controller — Classroom.
 * Handles classroom creation, joining, and stream posts.
 */

const createClassroomController = (classroomService) => ({
    async create(req, res, next) {
        try {
            const classroom = await classroomService.createClassroom(req.user.id, req.body);
            res.status(201).json({ success: true, data: { classroom } });
        } catch (error) {
            next(error);
        }
    },

    async join(req, res, next) {
        try {
            const { code } = req.body;
            const classroom = await classroomService.joinClassroom(req.user.id, code);
            res.json({ success: true, message: 'Joined classroom successfully', data: { classroom } });
        } catch (error) {
            next(error);
        }
    },

    async getById(req, res, next) {
        try {
            const classroomId = parseInt(req.params.id);
            const classroom = await classroomService.getClassroom(classroomId);
            res.json({ success: true, data: { classroom } });
        } catch (error) {
            next(error);
        }
    },

    async getMyClassrooms(req, res, next) {
        try {
            let classrooms;
            if (req.user.role === 'TEACHER') {
                classrooms = await classroomService.getTeacherClassrooms(req.user.id);
            } else {
                classrooms = await classroomService.getStudentClassrooms(req.user.id);
            }
            res.json({ success: true, data: { classrooms } });
        } catch (error) {
            next(error);
        }
    },

    async createPost(req, res, next) {
        try {
            const classroomId = parseInt(req.params.id);
            const post = await classroomService.createPost(classroomId, req.user.id, req.body);
            res.status(201).json({ success: true, data: { post } });
        } catch (error) {
            next(error);
        }
    },

    async getPosts(req, res, next) {
        try {
            const classroomId = parseInt(req.params.id);
            const posts = await classroomService.getPosts(classroomId);
            res.json({ success: true, data: { posts } });
        } catch (error) {
            next(error);
        }
    },

    async getTeacherDashboard(req, res, next) {
        try {
            const dashboard = await classroomService.getTeacherDashboardData(req.user.id);
            res.json({ success: true, data: dashboard });
        } catch (error) {
            next(error);
        }
    },

    async deleteClassroom(req, res, next) {
        try {
            const classroomId = parseInt(req.params.id);
            await classroomService.deleteClassroom(req.user.id, classroomId);
            res.json({ success: true, message: 'Classroom deleted' });
        } catch (error) {
            next(error);
        }
    },

    async removeMember(req, res, next) {
        try {
            const classroomId = parseInt(req.params.id);
            const targetUserId = parseInt(req.params.userId);
            await classroomService.removeMember(req.user.id, classroomId, targetUserId);
            res.json({ success: true, message: 'Member removed' });
        } catch (error) {
            next(error);
        }
    },

    async leaveClassroom(req, res, next) {
        try {
            const classroomId = parseInt(req.params.id);
            await classroomService.leaveClassroom(req.user.id, classroomId);
            res.json({ success: true, message: 'Left classroom' });
        } catch (error) {
            next(error);
        }
    },
});

module.exports = createClassroomController;
