/**
 * Route definitions.
 * Wires Express routes to controllers with appropriate middleware.
 */

const express = require('express');
const authorize = require('../middleware/rbac');

const createRoutes = (controllers, auth) => {
    const router = express.Router();

    const { authController, userController, courseController, classroomController, quizController } =
        controllers;

    // ─── Auth Routes ─────────────────────────────────────────
    router.post('/auth/login', auth, authController.login);
    router.get('/auth/profile', auth, authController.getProfile);
    router.patch('/auth/role/:userId', auth, authorize('ADMIN'), authController.updateRole);
    router.post('/auth/otp/send', authController.sendOtp);
    router.post('/auth/otp/verify', authController.verifyOtp);

    // ─── User Routes ─────────────────────────────────────────
    router.get('/users/leaderboard', auth, userController.getLeaderboard);
    router.get('/users/achievements', auth, userController.getAchievements);
    router.get('/users/analytics', auth, userController.getAnalytics);
    router.get('/users/profile-stats', auth, userController.getProfileStats);
    router.patch('/users/profile', auth, userController.updateProfile);
    router.get('/users', auth, authorize('ADMIN'), userController.getAllUsers);
    router.get('/users/:id', auth, userController.getProfile);
    router.get('/users/:id/progress', auth, userController.getProgress);

    // ─── Course Routes ───────────────────────────────────────
    router.post('/courses', auth, authorize('TEACHER', 'ADMIN'), courseController.create);
    router.get('/courses', auth, courseController.getAll);
    router.get('/courses/my', auth, courseController.getMyCourses);
    router.get('/courses/:id', auth, courseController.getById);
    router.post('/courses/:id/modules', auth, authorize('TEACHER', 'ADMIN'), courseController.addModule);
    router.post('/courses/:id/enroll', auth, courseController.enroll);
    router.get('/courses/:id/progress', auth, courseController.getCourseProgress);

    // ─── Classroom Routes ────────────────────────────────────
    router.get('/classrooms/teacher-dashboard', auth, authorize('TEACHER'), classroomController.getTeacherDashboard);
    router.post('/classrooms', auth, authorize('TEACHER', 'ADMIN'), classroomController.create);
    router.post('/classrooms/join', auth, classroomController.join);
    router.get('/classrooms/my', auth, classroomController.getMyClassrooms);
    router.get('/classrooms/:id', auth, classroomController.getById);
    router.post('/classrooms/:id/posts', auth, classroomController.createPost);
    router.get('/classrooms/:id/posts', auth, classroomController.getPosts);
    router.delete('/classrooms/:id', auth, authorize('TEACHER', 'ADMIN'), classroomController.deleteClassroom);
    router.delete('/classrooms/:id/members/:userId', auth, authorize('TEACHER', 'ADMIN'), classroomController.removeMember);
    router.post('/classrooms/:id/leave', auth, classroomController.leaveClassroom);

    // ─── Quiz Routes ─────────────────────────────────────────
    router.get('/quiz/:moduleId', auth, quizController.getQuiz);
    router.post('/quiz/:moduleId/submit', auth, quizController.submitQuiz);

    // ─── Module Completion ───────────────────────────────────
    router.post('/modules/:moduleId/complete', auth, courseController.completeModule);
    router.put('/modules/:moduleId', auth, authorize('TEACHER', 'ADMIN'), courseController.updateModule);
    router.delete('/modules/:moduleId', auth, authorize('TEACHER', 'ADMIN'), courseController.deleteModule);

    // ─── Admin Master Routes ────────────────────────────────
    router.get('/admin/stats', auth, authorize('ADMIN'), controllers.adminController.getDashboardStats);
    router.delete('/admin/users/:userId', auth, authorize('ADMIN'), controllers.adminController.deleteUser);

    router.use('/upload', require('./uploadRoutes')(auth));

    return router;
};

module.exports = createRoutes;
