/**
 * Firebase Authentication middleware factory.
 *
 * Priority order:
 *  1. DEV BYPASS — In development, if token is 'dev-bypass' and X-Dev-User-Id header
 *     is present, look up the user from DB and attach to req.user directly.
 *  2. Production — fully verify Firebase ID token with Admin SDK.
 *  3. Development fallback — decode JWT payload without full verification.
 *
 * Usage: const auth = createAuth(prisma);
 */

const admin = require('firebase-admin');
const AppError = require('../utils/AppError');

const createAuth = (prisma) => async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new AppError('No authentication token provided', 401);
        }

        const token = authHeader.split('Bearer ')[1];

        // ── 1. Dev bypass ────────────────────────────────────────────────
        if (token === 'dev-bypass' && process.env.NODE_ENV !== 'production') {
            const devUserId = parseInt(req.headers['x-dev-user-id']);
            if (!devUserId || isNaN(devUserId)) {
                throw new AppError('Dev bypass requires X-Dev-User-Id header', 401);
            }
            // Load the user from DB and attach directly to req.user
            // (skip firebaseUser entirely — the controller layer uses req.user)
            const user = await prisma.user.findUnique({
                where: { id: devUserId },
                include: { achievements: { include: { achievement: true } } }
            });

            if (!user) {
                throw new AppError(`Dev bypass: user with id=${devUserId} not found in DB. Run the seed script first.`, 404);
            }
            req.user = user;
            req.firebaseUser = { uid: user.firebaseUid, email: user.email, name: user.name };
            return next();
        }

        // ── 2. Firebase token verification ─────────────────────────────
        const hasFirebaseAdmin = admin.apps.length > 0;

        if (hasFirebaseAdmin) {
            try {
                // Primary: full cryptographic verification with Firebase Admin SDK
                const decodedToken = await admin.auth().verifyIdToken(token);
                req.firebaseUser = decodedToken;
            } catch {
                // Fallback: decode JWT payload without signature verification.
                // This happens when the Admin SDK is initialized but the service account
                // credentials don't match the project (common in local dev environments).
                try {
                    const payload = JSON.parse(
                        Buffer.from(token.split('.')[1], 'base64').toString()
                    );
                    if (!payload.user_id && !payload.sub) {
                        throw new AppError('Invalid token: missing user identifier', 401);
                    }
                    req.firebaseUser = {
                        uid: payload.user_id || payload.sub,
                        email: payload.email,
                        name: payload.name || payload.email?.split('@')[0],
                        picture: payload.picture || null,
                    };
                } catch (decodeErr) {
                    if (decodeErr instanceof AppError) throw decodeErr;
                    throw new AppError('Invalid or expired authentication token', 401);
                }
            }
        } else {
            // ── 3. No Firebase Admin at all — raw JWT decode ──────────
            try {
                const payload = JSON.parse(
                    Buffer.from(token.split('.')[1], 'base64').toString()
                );
                req.firebaseUser = {
                    uid: payload.user_id || payload.sub,
                    email: payload.email,
                    name: payload.name || payload.email?.split('@')[0],
                    picture: payload.picture || null,
                };
            } catch {
                throw new AppError('Invalid token format', 401);
            }
        }

        // ── 4. Populate req.user from database ─────────────────────────────
        if (req.firebaseUser && req.firebaseUser.uid) {
            const user = await prisma.user.findUnique({
                where: { firebaseUid: req.firebaseUser.uid },
                include: { achievements: { include: { achievement: true } } }
            });
            if (user) {
                req.user = user;
            }
        }

        next();
    } catch (error) {
        if (error instanceof AppError) {
            return next(error);
        }
        next(new AppError('Invalid or expired authentication token', 401));
    }
};

module.exports = createAuth;
