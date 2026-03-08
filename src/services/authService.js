/**
 * BLL — Auth Service.
 * Handles user registration flow after Firebase authentication.
 * Firebase handles the actual authentication; this service manages the User record in our DB.
 */

const AppError = require('../utils/AppError');
const { validateEmail, validateRequired } = require('../utils/validators');

class AuthService {
    constructor(userRepository, emailService) {
        this.userRepository = userRepository;
        this.emailService = emailService;
    }

    /**
     * Register or retrieve a user after Firebase sign-in.
     * Called after the client authenticates with Firebase and sends the ID token.
     */
    async loginOrRegister(firebaseUser, metadata = {}) {
        const { uid, email, name, picture } = firebaseUser;

        // Ensure metadata is at least an empty object to avoid crashes
        const safeMetadata = metadata || {};

        // Check if user already exists
        let user = await this.userRepository.findByFirebaseUid(uid);

        if (user) {
            // If user exists but we have metadata (likely a registration race condition), update it
            if (Object.keys(metadata).length > 0) {
                user = await this.userRepository.prisma.user.update({
                    where: { id: user.id },
                    data: {
                        role: safeMetadata.role || user.role,
                        grade: safeMetadata.grade || user.grade,
                        school: safeMetadata.school || user.school,
                        department: safeMetadata.department || user.department,
                        specialization: safeMetadata.specialization || user.specialization,
                        name: safeMetadata.name || user.name,
                    },
                });
            }
            return { user, isNewUser: false };
        }

        // Create new user in our database with optional metadata
        user = await this.userRepository.create({
            firebaseUid: uid,
            email: email,
            name: safeMetadata.name || name || email.split('@')[0],
            avatarUrl: picture || null,
            role: safeMetadata.role || 'STUDENT',
            grade: safeMetadata.grade || null,
            school: safeMetadata.school || null,
            department: safeMetadata.department || null,
            specialization: safeMetadata.specialization || null,
        });

        return { user, isNewUser: true };
    }

    /**
     * Get the full user profile by Firebase UID.
     */
    async getProfile(firebaseUid) {
        const user = await this.userRepository.findByFirebaseUid(firebaseUid);
        if (!user) {
            throw new AppError('User not found', 404);
        }
        return user;
    }

    /**
     * Update user role (Admin only).
     */
    async updateUserRole(userId, role) {
        const validRoles = ['STUDENT', 'TEACHER', 'ADMIN'];
        if (!validRoles.includes(role)) {
            throw new AppError(`Invalid role. Must be one of: ${validRoles.join(', ')}`, 400);
        }

        const user = await this.userRepository.findById(userId);
        if (!user) {
            throw new AppError('User not found', 404);
        }

        return this.userRepository.prisma.user.update({
            where: { id: userId },
            data: { role },
        });
    }

    /**
     * Generate a 6-digit OTP, store it, and send it via email.
     */
    async generateAndSendOtp(email) {
        // Generate 6-digit OTP
        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        // Store in DB
        await this.userRepository.prisma.otp.create({
            data: {
                email,
                code: otpCode,
                expiresAt,
            },
        });

        // Send email
        if (this.emailService) {
            await this.emailService.sendOtpEmail(email, otpCode);
        } else {
            console.warn(`[OTP] Email service not configured. Log for dev: ${email} -> ${otpCode}`);
        }

        return { success: true };
    }

    /**
     * Verify the provided OTP code.
     */
    async verifyOtp(email, code) {
        // Find latest non-expired and non-verified OTP for this email
        const otpRecord = await this.userRepository.prisma.otp.findFirst({
            where: {
                email,
                code,
                verified: false,
                expiresAt: { gt: new Date() },
            },
            orderBy: { createdAt: 'desc' },
        });

        if (!otpRecord) {
            throw new AppError('Invalid or expired verification code', 400);
        }

        // Mark as verified
        await this.userRepository.prisma.otp.update({
            where: { id: otpRecord.id },
            data: { verified: true },
        });

        return { success: true };
    }
}

module.exports = AuthService;
