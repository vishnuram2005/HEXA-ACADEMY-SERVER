/**
 * HexaAcademy Server — Express Entry Point.
 *
 * Wires together all three layers:
 *   1. DAL: Prisma + Repositories
 *   2. BLL: Services (receive repos via dependency injection)
 *   3. PL Bridge: Controllers + Routes
 */

require('dotenv').config();
const express = require('express');
const path = require('path');
const multer = require('multer');
const fs = require('fs');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const admin = require('firebase-admin');
const { PrismaClient } = require('@prisma/client');

const errorHandler = require('./middleware/errorHandler');
const createAuth = require('./middleware/auth');
const createRoutes = require('./routes');

// ─── Repositories (DAL) ──────────────────────────────────
const UserRepository = require('./repositories/userRepository');
const CourseRepository = require('./repositories/courseRepository');
const ClassroomRepository = require('./repositories/classroomRepository');
const ProgressRepository = require('./repositories/progressRepository');
const QuizRepository = require('./repositories/quizRepository');
const AdminRepository = require('./repositories/adminRepository');

// ─── Services (BLL) ──────────────────────────────────────
const AuthService = require('./services/authService');
const EmailService = require('./services/emailService');
const UserService = require('./services/userService');
const CourseService = require('./services/courseService');
const ClassroomService = require('./services/classroomService');
const QuizService = require('./services/quizService');
const GamificationService = require('./services/gamificationService');
const AdminService = require('./services/adminService');

// ─── Controllers ─────────────────────────────────────────
const createAuthController = require('./controllers/authController');
const createUserController = require('./controllers/userController');
const createCourseController = require('./controllers/courseController');
const createClassroomController = require('./controllers/classroomController');
const createQuizController = require('./controllers/quizController');
const createAdminController = require('./controllers/adminController');

// ─── Initialize ──────────────────────────────────────────

// Prisma
const prisma = new PrismaClient();

// Firebase Admin SDK
// Supports three initialization methods (in priority order):
//   1. FIREBASE_SERVICE_ACCOUNT_JSON env var — JSON string (ideal for Railway/Render)
//   2. FIREBASE_SERVICE_ACCOUNT_PATH env var  — path to JSON file
//   3. No credentials                         — falls back to JWT decode (dev only)
if (!admin.apps.length) {
    const inlineJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;

    if (inlineJson) {
        try {
            const serviceAccount = JSON.parse(inlineJson);
            admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
            console.log('✅ Firebase Admin SDK initialized (inline JSON)');
        } catch (err) {
            console.warn('⚠️  FIREBASE_SERVICE_ACCOUNT_JSON is invalid JSON:', err.message);
            admin.initializeApp();
        }
    } else if (serviceAccountPath) {
        try {
            const serviceAccount = require(path.resolve(serviceAccountPath));
            admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
            console.log('✅ Firebase Admin SDK initialized (file path)');
        } catch (err) {
            console.warn('⚠️  Firebase service account file not found:', err.message);
            admin.initializeApp();
        }
    } else {
        console.warn('⚠️  No Firebase credentials set. Auth tokens verified via JWT decode only (dev mode).');
        admin.initializeApp();
    }
}

// ─── Dependency Injection ────────────────────────────────

// Layer 1: DAL — Repositories receive Prisma client
const userRepository = new UserRepository(prisma);
const courseRepository = new CourseRepository(prisma);
const classroomRepository = new ClassroomRepository(prisma);
const progressRepository = new ProgressRepository(prisma);
const quizRepository = new QuizRepository(prisma);
const adminRepository = new AdminRepository(prisma);

// Layer 2: BLL — Services receive Repositories
const emailService = new EmailService();
const authService = new AuthService(userRepository, emailService);
const gamificationService = new GamificationService(userRepository, quizRepository, progressRepository);
const userService = new UserService(userRepository, progressRepository);
const courseService = new CourseService(courseRepository, progressRepository, gamificationService);
const classroomService = new ClassroomService(classroomRepository, courseRepository);
const quizService = new QuizService(quizRepository, progressRepository, gamificationService);
const adminService = new AdminService(adminRepository);

// Layer 3: Controllers receive Services
const controllers = {
    authController: createAuthController(authService),
    userController: createUserController(userService),
    courseController: createCourseController(courseService),
    classroomController: createClassroomController(classroomService),
    quizController: createQuizController(quizService),
    adminController: createAdminController(adminService),
};

// Auth Middleware (Configured with Prisma for dev bypass)
const auth = createAuth(prisma);

// ─── Express App ─────────────────────────────────────────

const app = express();

// Middleware
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.static('uploads'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve uploaded files (avatars, etc.)
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
app.use('/uploads', express.static(uploadsDir));

// === Avatar Upload Route ===
const avatarStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = path.join(uploadsDir, 'avatars');
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname) || '.png';
        cb(null, `avatar-${req.user.id}-${Date.now()}${ext}`);
    },
});
const avatarUpload = multer({
    storage: avatarStorage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) cb(null, true);
        else cb(new Error('Only image files are allowed'), false);
    },
});

// Upload avatar endpoint (needs auth, returns public URL)
app.post('/api/upload/avatar', auth, avatarUpload.single('avatar'), (req, res) => {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    const avatarUrl = `/uploads/avatars/${req.file.filename}`;
    res.json({ success: true, data: { avatarUrl } });
});

// API Routes
app.use('/api', createRoutes(controllers, auth));

// Health check
app.get('/health', (req, res) => {
    res.json({ success: true, message: 'HexaAcademy API is running', timestamp: new Date() });
});

// Root route - redirect to health or show welcome
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Welcome to HexaAcademy API',
        docs: '/api-docs', // placeholder for future docs
        health: '/health'
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// Centralized error handler
app.use(errorHandler);

// ─── Start Server ────────────────────────────────────────

const PORT = process.env.PORT || 5000;

const start = async () => {
    try {
        await prisma.$connect();
        console.log('✅ Database connected');

        app.listen(PORT, () => {
            console.log(`🚀 HexaAcademy server running on http://localhost:${PORT}`);
            console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};

start();

// Graceful shutdown
process.on('SIGINT', async () => {
    await prisma.$disconnect();
    process.exit(0);
});

module.exports = app;
