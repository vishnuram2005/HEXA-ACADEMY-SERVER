/**
 * Seed script — Create / configure Admin and Teacher accounts.
 *
 * 1. Creates/Updates Firebase Auth users
 * 2. Creates/Updates DB records with correct roles
 *
 * Usage:  node scripts/seedAdmin.js
 */

const { PrismaClient } = require('@prisma/client');

const FIREBASE_API_KEY = 'AIzaSyD9SOBtbm3wGs_ci-4A6TdoDYoHIWTWH6E';

const ACCOUNTS = [
    {
        email: 'adminhexaacademy@gmail.com',
        password: 'Admin@123',
        name: 'HexaAdmin',
        role: 'ADMIN'
    },
    {
        email: 'teacher@hexaacademy.com',
        password: 'Teacher@2024',
        name: 'Dr. Sarah Mitchell',
        role: 'TEACHER',
        department: 'Physics',
        specialization: 'Quantum Mechanics'
    }
];

// Helper to call Firebase REST endpoints
async function firebasePost(endpoint, body) {
    const url = `https://identitytoolkit.googleapis.com/v1/${endpoint}?key=${FIREBASE_API_KEY}`;
    const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
    return res.json();
}

async function main() {
    const prisma = new PrismaClient();

    try {
        for (const account of ACCOUNTS) {
            console.log(`\n--- Processing ${account.role}: ${account.email} ---`);

            let firebaseUid = null;

            // ── Step 1: Try to sign up ──────────────────────────────────────
            console.log('Attempting Firebase signup...');
            const signUp = await firebasePost('accounts:signUp', {
                email: account.email,
                password: account.password,
                returnSecureToken: true,
            });

            if (!signUp.error) {
                firebaseUid = signUp.localId;
                console.log(`✅ Firebase user created. UID: ${firebaseUid}`);
            } else if (signUp.error.message === 'EMAIL_EXISTS') {
                console.log('Firebase user already exists. Attempting to get UID via sign-in...');

                // Try current password
                const signIn = await firebasePost('accounts:signInWithPassword', {
                    email: account.email,
                    password: account.password,
                    returnSecureToken: true,
                });

                if (!signIn.error) {
                    firebaseUid = signIn.localId;
                    console.log(`✅ Signed in successfully. UID: ${firebaseUid}`);
                } else {
                    console.warn(`⚠️  Firebase sign-in failed: ${signIn.error.message}`);
                    console.warn(`   Password for ${account.email} may be different in Firebase.`);

                    // If we can't sign in, we'll try to find the user in DB to see if we already have their UID
                    const existingDbUser = await prisma.user.findUnique({
                        where: { email: account.email }
                    });

                    if (existingDbUser && existingDbUser.firebaseUid) {
                        firebaseUid = existingDbUser.firebaseUid;
                        console.log(`ℹ️  Using existing Firebase UID from DB: ${firebaseUid}`);
                    } else {
                        console.error(`❌ Could not determine Firebase UID for ${account.email}.`);
                        console.error(`   Please ensure the account is set up with password: ${account.password}`);
                        continue;
                    }
                }
            } else {
                console.error(`❌ Firebase signup failed: ${signUp.error.message}`);
                continue;
            }

            // ── Step 2: Create or update DB user ────────────────────────────
            console.log('Updating database record...');
            const user = await prisma.user.upsert({
                where: { email: account.email },
                update: {
                    role: account.role,
                    firebaseUid: firebaseUid,
                    name: account.name,
                    department: account.department || null,
                    specialization: account.specialization || null,
                },
                create: {
                    firebaseUid: firebaseUid,
                    email: account.email,
                    name: account.name,
                    role: account.role,
                    department: account.department || null,
                    specialization: account.specialization || null,
                    xp: 0,
                    level: 1,
                    title: 'Newcomer',
                },
            });

            console.log(`✅ DB user ${account.role} configured. (id=${user.id})`);
        }

        console.log('\n🚀 Seeding complete.');
    } catch (err) {
        console.error('\n❌ Error:', err.message);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

main();
