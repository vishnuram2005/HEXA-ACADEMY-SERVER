/**
 * Database Seed — HexaAcademy
 * Creates realistic demo data: users, courses, quiz modules, classrooms, achievements.
 *
 * Run with: node prisma/seed.js
 *
 * Users created:
 *  id=1  student@hexaacademy.com  (STUDENT — Alex Rivera, xp=1250)
 *  id=2  teacher@hexaacademy.com  (TEACHER — Dr. Sarah Smith)
 *  id=3  admin@hexaacademy.com    (ADMIN)
 *  id=4–7 additional students for leaderboard
 */

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// ─── Helpers ─────────────────────────────────────────────────
function quizContent(questions) {
    return {
        questions: questions.map(({ question, options, explanation, xpReward }) => ({
            question,
            options,
            explanation,
            xpReward,
        })),
        correctAnswers: questions.map(q => q.correctIndex),
    };
}

// ─── Main Seed ───────────────────────────────────────────────
async function main() {
    console.log('🌱 Seeding HexaAcademy database...\n');

    // ── 0. Clear existing data (safe reset) ──────────────────
    await prisma.userAchievement.deleteMany();
    await prisma.classroomPost.deleteMany();
    await prisma.classroomMember.deleteMany();
    await prisma.classroom.deleteMany();
    await prisma.progress.deleteMany();
    await prisma.enrollment.deleteMany();
    await prisma.module.deleteMany();
    await prisma.course.deleteMany();
    await prisma.achievement.deleteMany();
    await prisma.user.deleteMany();
    console.log('✅ Cleared existing data');

    // ── 1. Users ─────────────────────────────────────────────
    const users = await Promise.all([
        prisma.user.create({ data: { firebaseUid: 'dev-student-001', name: 'Alex Rivera', email: 'student@hexaacademy.com', role: 'STUDENT', xp: 1250, level: 5, title: 'Rising Star' } }),
        prisma.user.create({ data: { firebaseUid: 'dev-teacher-001', name: 'Dr. Sarah Smith', email: 'teacher@hexaacademy.com', role: 'TEACHER', xp: 5000, level: 15, title: 'Master Educator' } }),
        prisma.user.create({ data: { firebaseUid: 'dev-admin-001', name: 'System Admin', email: 'admin@hexaacademy.com', role: 'ADMIN', xp: 10000, level: 50, title: 'Architect' } }),
        prisma.user.create({ data: { firebaseUid: 'dev-student-002', name: 'Emma Wilson', email: 'emma@hexaacademy.com', role: 'STUDENT', xp: 4500, level: 12, title: 'Einstein' } }),
        prisma.user.create({ data: { firebaseUid: 'dev-student-003', name: 'Liam Chen', email: 'liam@hexaacademy.com', role: 'STUDENT', xp: 3800, level: 10, title: 'Scholar' } }),
        prisma.user.create({ data: { firebaseUid: 'dev-student-004', name: 'Sophia Rodriguez', email: 'sophia@hexaacademy.com', role: 'STUDENT', xp: 3200, level: 9, title: 'Scholar' } }),
        prisma.user.create({ data: { firebaseUid: 'dev-student-005', name: 'Noah Brown', email: 'noah@hexaacademy.com', role: 'STUDENT', xp: 1100, level: 4, title: 'Newcomer' } }),
        prisma.user.create({ data: { firebaseUid: 'dev-student-006', name: 'Olivia Kim', email: 'olivia@hexaacademy.com', role: 'STUDENT', xp: 950, level: 3, title: 'Newcomer' } }),
    ]);
    const [student, teacher, , emma, liam, sophia, noah, olivia] = users;
    console.log(`✅ Created ${users.length} users`);

    // ── 2. Courses ───────────────────────────────────────────
    const courses = await Promise.all([
        prisma.course.create({ data: { title: 'Modern Physics: Quantum World', description: 'Explore the fascinating quantum realm — wave-particle duality, uncertainty, and entanglement.', subject: 'Physics', grade: 10, createdBy: teacher.id } }),
        prisma.course.create({ data: { title: 'Advanced Calculus', description: 'Master limits, derivatives, integrals, and real-world modelling with calculus.', subject: 'Math', grade: 11, createdBy: teacher.id } }),
        prisma.course.create({ data: { title: 'Organic Chemistry Basics', description: 'From carbon bonds to functional groups — build the foundation of organic chemistry.', subject: 'Chemistry', grade: 9, createdBy: teacher.id } }),
        prisma.course.create({ data: { title: 'Intro to Python Programming', description: 'Write your first programs, learn loops, functions, and build mini-projects.', subject: 'Computer Science', grade: 8, createdBy: teacher.id } }),
        prisma.course.create({ data: { title: 'Astronomy: Our Solar System', description: 'Journey through the planets, moons, and the sun that make up our cosmic neighborhood.', subject: 'Physics', grade: 7, createdBy: teacher.id } }),
        prisma.course.create({ data: { title: 'Genetics & DNA', description: 'Discover the blueprint of life — how traits are passed down and the structure of DNA.', subject: 'Biology', grade: 10, createdBy: teacher.id } }),
        prisma.course.create({ data: { title: 'Introduction to AI', description: 'Learn the basics of Machine Learning, Neural Networks, and how AI is changing our world.', subject: 'Computer Science', grade: 12, createdBy: teacher.id } }),
        prisma.course.create({ data: { title: 'Renewable Energy', description: 'Solar, wind, hydro, and geothermal — how we can power the future sustainably.', subject: 'Biology', grade: 9, createdBy: teacher.id } }),
    ]);
    const [physics, calculus, chemistry, python, astronomy, genetics, ai, energy] = courses;
    console.log(`✅ Created ${courses.length} courses`);

    // ── 3. Modules — Each course gets TEXT + QUIZ + PUZZLE + SIMULATION ──
    // ─── Physics ──────────────────────────────────────────────
    const physicsMods = await Promise.all([
        prisma.module.create({ data: { courseId: physics.id, title: 'Introduction to Quantum Mechanics', type: 'TEXT', content: { body: 'Quantum mechanics is the branch of physics relating to the very small. It results in what may appear to be some very strange conclusions about the physical world.\n\nAt the quantum scale, particles behave in ways that defy our everyday intuition. Electrons can exist in multiple states simultaneously (superposition), and measuring one property inevitably disturbs another (uncertainty principle).', keyPoints: ['Quantum mechanics governs particles at the atomic and subatomic level', 'Superposition allows particles to exist in multiple states at once', 'The uncertainty principle limits simultaneous measurement precision', 'Quantum effects are negligible at macroscopic scales'] }, xpReward: 30, orderIndex: 0 } }),
        prisma.module.create({ data: { courseId: physics.id, title: 'Wave-Particle Duality', type: 'TEXT', content: { body: 'Light and matter exhibit properties of both waves and particles. The famous double-slit experiment demonstrates this duality clearly.\n\nWhen photons pass through two narrow slits, they create an interference pattern on a detector — a hallmark of wave behavior. Yet when detected individually, each photon arrives as a single point — particle behavior.', keyPoints: ['The double-slit experiment reveals wave-particle duality', 'Photons create interference patterns yet arrive as individual particles', 'De Broglie proposed that all matter has wave-like properties', 'The wavelength is inversely proportional to momentum: λ = h/p'] }, xpReward: 35, orderIndex: 1 } }),
        prisma.module.create({
            data: {
                courseId: physics.id, title: 'Quantum Concepts — Puzzle', type: 'PUZZLE', xpReward: 50, orderIndex: 2,
                content: {
                    instruction: 'Match each quantum physics term with its correct definition.',
                    pairs: [
                        { term: 'Superposition', definition: 'A particle exists in multiple states simultaneously' },
                        { term: 'Entanglement', definition: 'Two particles share correlated quantum states regardless of distance' },
                        { term: 'Wave Function', definition: 'Mathematical description of a quantum system\'s state' },
                        { term: 'Uncertainty Principle', definition: 'Cannot simultaneously know exact position and momentum' },
                    ],
                    shuffledDefinitions: [
                        'Cannot simultaneously know exact position and momentum',
                        'A particle exists in multiple states simultaneously',
                        'Mathematical description of a quantum system\'s state',
                        'Two particles share correlated quantum states regardless of distance',
                    ]
                }
            }
        }),
        prisma.module.create({
            data: {
                courseId: physics.id, title: 'Special Relativity — Quiz', type: 'QUIZ', xpReward: 150, orderIndex: 3,
                content: quizContent([
                    { question: 'What is the speed of light in a vacuum?', options: ['3 × 10⁶ m/s', '3 × 10⁸ m/s', '3 × 10¹⁰ m/s', '3 × 10⁴ m/s'], correctIndex: 1, explanation: 'The speed of light in a vacuum is approximately 3 × 10⁸ m/s, a fundamental constant denoted by "c".', xpReward: 25 },
                    { question: "Which equation represents Einstein's mass-energy equivalence?", options: ['F = ma', 'E = mc²', 'PV = nRT', 'E = hf'], correctIndex: 1, explanation: 'E = mc² states that energy equals mass multiplied by the speed of light squared.', xpReward: 25 },
                    { question: 'Time dilation occurs when an observer is moving at speeds close to:', options: ['The speed of sound', 'Terminal velocity', 'The speed of light', 'Escape velocity'], correctIndex: 2, explanation: 'Time dilation becomes significant at relativistic speeds — a moving clock ticks slower.', xpReward: 30 },
                    { question: 'Which particle is the carrier of the electromagnetic force?', options: ['Gluon', 'W boson', 'Photon', 'Graviton'], correctIndex: 2, explanation: 'The photon is the massless gauge boson that mediates the electromagnetic force.', xpReward: 25 },
                ])
            }
        }),
        prisma.module.create({
            data: {
                courseId: physics.id, title: 'Photoelectric Effect — Simulation', type: 'SIMULATION', xpReward: 60, orderIndex: 4,
                content: {
                    description: 'Simulate the photoelectric effect: observe how light ejects electrons from a metal surface.',
                    steps: [
                        { title: 'Setup', body: 'A clean metal plate is placed inside a vacuum chamber. A light source is aimed at the plate. An ammeter measures any current produced by ejected electrons.', observation: 'No current flows yet — the light source is off.' },
                        { title: 'Low-Frequency Light', body: 'We shine red light (low frequency, ~4.3 × 10¹⁴ Hz) at the metal plate. Despite high intensity, no electrons are ejected.', formula: 'f < f₀ (threshold frequency)', observation: 'No electrons are emitted regardless of intensity. This contradicts classical wave theory!' },
                        { title: 'High-Frequency Light', body: 'We switch to ultraviolet light (high frequency, ~7.5 × 10¹⁴ Hz). Electrons are immediately ejected, even at low intensity.', formula: 'E = hf − φ (Einstein\'s equation)', observation: 'Electrons are emitted instantly. The kinetic energy depends on frequency, not intensity.' },
                        { title: 'Increasing Intensity', body: 'Keeping the UV frequency constant, we increase the light intensity. More electrons are ejected, but their maximum kinetic energy remains the same.', observation: 'Intensity affects the NUMBER of electrons, not their energy. This proves light consists of photon packets.' },
                        { title: 'Conclusion', body: 'The photoelectric effect demonstrates that light energy is quantized into packets called photons. The energy of each photon is E = hf, where h is Planck\'s constant.', formula: 'E_photon = hf = 6.626 × 10⁻³⁴ × f', observation: 'This experiment was key evidence for quantum mechanics and earned Einstein the Nobel Prize in 1921.' },
                    ]
                }
            }
        }),
    ]);

    // ─── Calculus ─────────────────────────────────────────────
    const calculusMods = await Promise.all([
        prisma.module.create({ data: { courseId: calculus.id, title: 'Limits and Continuity', type: 'TEXT', content: { body: 'A limit describes the value that a function approaches as the input approaches some value. Limits are the foundation of calculus.\n\nFormally, lim(x→a) f(x) = L means that for every ε > 0, there exists a δ > 0 such that |f(x) - L| < ε whenever 0 < |x - a| < δ.', keyPoints: ['Limits describe the behavior of a function near a point', 'A function is continuous at a point if the limit equals the function value', 'One-sided limits approach from the left or right independently', 'L\'Hôpital\'s rule helps evaluate indeterminate forms like 0/0'] }, xpReward: 30, orderIndex: 0 } }),
        prisma.module.create({ data: { courseId: calculus.id, title: 'Derivatives and Differentiation', type: 'TEXT', content: { body: 'The derivative of a function measures its instantaneous rate of change. It is the cornerstone of differential calculus.\n\nThe derivative f\'(x) = lim(h→0) [f(x+h) - f(x)] / h gives us the slope of the tangent line at any point.', keyPoints: ['The derivative gives the instantaneous rate of change', 'Power rule: d/dx(xⁿ) = nxⁿ⁻¹', 'Product rule: d/dx(fg) = f\'g + fg\'', 'Chain rule: d/dx(f(g(x))) = f\'(g(x)) · g\'(x)'] }, xpReward: 35, orderIndex: 1 } }),
        prisma.module.create({
            data: {
                courseId: calculus.id, title: 'Differentiation Rules — Puzzle', type: 'PUZZLE', xpReward: 45, orderIndex: 2,
                content: {
                    instruction: 'Match each calculus rule with its formula.',
                    pairs: [
                        { term: 'Power Rule', definition: 'd/dx(xⁿ) = nxⁿ⁻¹' },
                        { term: 'Product Rule', definition: 'd/dx(fg) = f\'g + fg\'' },
                        { term: 'Chain Rule', definition: 'd/dx(f(g(x))) = f\'(g(x)) · g\'(x)' },
                        { term: 'Quotient Rule', definition: 'd/dx(f/g) = (f\'g - fg\') / g²' },
                    ],
                    shuffledDefinitions: [
                        'd/dx(f/g) = (f\'g - fg\') / g²',
                        'd/dx(fg) = f\'g + fg\'',
                        'd/dx(xⁿ) = nxⁿ⁻¹',
                        'd/dx(f(g(x))) = f\'(g(x)) · g\'(x)',
                    ]
                }
            }
        }),
        prisma.module.create({
            data: {
                courseId: calculus.id, title: 'Derivatives — Quiz', type: 'QUIZ', xpReward: 120, orderIndex: 3,
                content: quizContent([
                    { question: 'What is the derivative of f(x) = x²?', options: ['x', '2x', 'x²', '2x²'], correctIndex: 1, explanation: 'Using the power rule: d/dx(xⁿ) = n·xⁿ⁻¹. So d/dx(x²) = 2x.', xpReward: 25 },
                    { question: 'What does the derivative represent?', options: ['Area under the curve', 'Rate of change at a point', 'Total distance', 'Average value'], correctIndex: 1, explanation: 'The derivative gives the instantaneous rate of change of a function at any given point.', xpReward: 25 },
                    { question: 'If f(x) = 5, what is f\'(x)?', options: ['5', '1', '0', 'undefined'], correctIndex: 2, explanation: 'The derivative of any constant is 0, since constants have no rate of change.', xpReward: 20 },
                    { question: 'What is the chain rule used for?', options: ['Integrating products', 'Differentiating composite functions', 'Finding limits', 'Solving ODEs'], correctIndex: 1, explanation: 'The chain rule differentiates composite functions: dy/dx = f\'(g(x)) · g\'(x).', xpReward: 30 },
                ])
            }
        }),
        prisma.module.create({
            data: {
                courseId: calculus.id, title: 'Tangent Line — Simulation', type: 'SIMULATION', xpReward: 55, orderIndex: 4,
                content: {
                    description: 'Visualize how the derivative relates to the slope of a tangent line on the curve f(x) = x².',
                    steps: [
                        { title: 'The Curve', body: 'Consider the parabola y = x². At any point on this curve, we want to find the slope of the line that just "touches" the curve — the tangent line.', formula: 'f(x) = x²' },
                        { title: 'Secant to Tangent', body: 'A secant line passes through two points on the curve. As the second point gets closer and closer to the first, the secant line approaches the tangent line.', formula: 'slope = [f(x+h) - f(x)] / h' },
                        { title: 'Taking the Limit', body: 'As h → 0, the secant slope becomes the derivative. For f(x) = x²: [(x+h)² - x²] / h = [2xh + h²] / h = 2x + h → 2x.', formula: 'f\'(x) = lim(h→0) (2x + h) = 2x', observation: 'The derivative of x² is 2x — the slope of the tangent at any x-value.' },
                        { title: 'At x = 3', body: 'The tangent line at x = 3 has slope f\'(3) = 2(3) = 6. The tangent line equation is y - 9 = 6(x - 3), or y = 6x - 9.', formula: 'y = 6x - 9', observation: 'At x = 3, the curve rises steeply with a slope of 6.' },
                    ]
                }
            }
        }),
    ]);

    // ─── Chemistry ────────────────────────────────────────────
    const chemMods = await Promise.all([
        prisma.module.create({ data: { courseId: chemistry.id, title: 'Carbon and Bonding', type: 'TEXT', content: { body: 'Carbon is unique in its ability to form four covalent bonds, allowing it to create a vast array of complex molecules.\n\nThis tetravalence makes carbon the backbone of organic chemistry. Carbon atoms can bond with each other to form chains, rings, and branched structures.', keyPoints: ['Carbon has 4 valence electrons for bonding', 'Covalent bonds involve shared electron pairs', 'Carbon can form single, double, and triple bonds', 'Hydrocarbons are molecules with only C and H atoms'] }, xpReward: 25, orderIndex: 0 } }),
        prisma.module.create({
            data: {
                courseId: chemistry.id, title: 'Functional Groups — Puzzle', type: 'PUZZLE', xpReward: 40, orderIndex: 1,
                content: {
                    instruction: 'Match each functional group with its characteristic.',
                    pairs: [
                        { term: 'Hydroxyl (-OH)', definition: 'Found in alcohols, makes molecules water-soluble' },
                        { term: 'Carboxyl (-COOH)', definition: 'Found in organic acids, donates H⁺ ions' },
                        { term: 'Amino (-NH₂)', definition: 'Found in amino acids, acts as a base' },
                        { term: 'Carbonyl (C=O)', definition: 'Found in ketones and aldehydes' },
                    ],
                    shuffledDefinitions: [
                        'Found in ketones and aldehydes',
                        'Found in amino acids, acts as a base',
                        'Found in alcohols, makes molecules water-soluble',
                        'Found in organic acids, donates H⁺ ions',
                    ]
                }
            }
        }),
        prisma.module.create({
            data: {
                courseId: chemistry.id, title: 'Organic Chemistry — Quiz', type: 'QUIZ', xpReward: 100, orderIndex: 2,
                content: quizContent([
                    { question: 'How many covalent bonds can carbon form?', options: ['2', '3', '4', '6'], correctIndex: 2, explanation: 'Carbon has 4 valence electrons, allowing it to form 4 covalent bonds.', xpReward: 20 },
                    { question: 'Which functional group is present in alcohols?', options: ['-COOH', '-OH', '-NH₂', '-CHO'], correctIndex: 1, explanation: 'Alcohols are characterized by the hydroxyl (-OH) functional group.', xpReward: 25 },
                    { question: 'What does IUPAC stand for?', options: ['International Union of Pure and Applied Chemistry', 'International Union of Physical and Applied Compounds', 'Institute for Universal Pure Analytical Chemistry', 'International Units for Pure Acid Chemistry'], correctIndex: 0, explanation: 'IUPAC sets the standards for chemical nomenclature worldwide.', xpReward: 20 },
                ])
            }
        }),
        prisma.module.create({
            data: {
                courseId: chemistry.id, title: 'Combustion Reaction — Simulation', type: 'SIMULATION', xpReward: 50, orderIndex: 3,
                content: {
                    description: 'Step through the complete combustion of methane (CH₄) and understand the energy changes.',
                    steps: [
                        { title: 'Reactants', body: 'Methane (CH₄) is mixed with oxygen (O₂). Methane is the simplest hydrocarbon — one carbon atom bonded to four hydrogen atoms.', formula: 'CH₄ + O₂ → ?' },
                        { title: 'Breaking Bonds', body: 'Energy must be supplied to break the C-H bonds in methane and the O=O bonds in oxygen. This is the activation energy required to start the reaction.', observation: 'Bond breaking is endothermic — it requires energy input.' },
                        { title: 'Forming Products', body: 'New bonds form: C=O bonds in CO₂ and O-H bonds in H₂O. These new bonds release more energy than was used to break the old ones.', formula: 'CH₄ + 2O₂ → CO₂ + 2H₂O', observation: 'Bond formation is exothermic — it releases energy.' },
                        { title: 'Energy Balance', body: 'The combustion of methane releases 890 kJ/mol of energy. This is why natural gas is used as a fuel — the reaction is strongly exothermic.', formula: 'ΔH = -890 kJ/mol', observation: 'This energy appears as heat and light — the flame you see on a gas stove!' },
                    ]
                }
            }
        }),
    ]);

    // ─── Python ───────────────────────────────────────────────
    const pythonMods = await Promise.all([
        prisma.module.create({ data: { courseId: python.id, title: 'Variables & Data Types', type: 'TEXT', content: { body: 'Python variables are used to store data. Common types include int, float, str, bool, and list.\n\nUnlike many languages, Python uses dynamic typing — you don\'t need to declare the type of a variable. The interpreter infers it from the assigned value.', keyPoints: ['Variables are created when you assign a value: x = 5', 'Python has int, float, str, bool, list, dict, tuple types', 'type() function reveals the data type of any variable', 'Variables can change type dynamically'] }, xpReward: 20, orderIndex: 0 } }),
        prisma.module.create({ data: { courseId: python.id, title: 'Control Flow', type: 'TEXT', content: { body: 'Control flow statements (if/elif/else, for, while) determine the execution order of your program.\n\nPython uses indentation (typically 4 spaces) to define code blocks instead of curly braces.', keyPoints: ['if/elif/else for conditional execution', 'for loops iterate over sequences', 'while loops run until a condition is False', 'break exits a loop, continue skips to the next iteration'] }, xpReward: 25, orderIndex: 1 } }),
        prisma.module.create({
            data: {
                courseId: python.id, title: 'Python Keywords — Puzzle', type: 'PUZZLE', xpReward: 35, orderIndex: 2,
                content: {
                    instruction: 'Match each Python keyword with what it does.',
                    pairs: [
                        { term: 'def', definition: 'Defines a new function' },
                        { term: 'return', definition: 'Sends a value back from a function' },
                        { term: 'import', definition: 'Loads a module or library' },
                        { term: 'lambda', definition: 'Creates a small anonymous function' },
                    ],
                    shuffledDefinitions: [
                        'Creates a small anonymous function',
                        'Defines a new function',
                        'Loads a module or library',
                        'Sends a value back from a function',
                    ]
                }
            }
        }),
        prisma.module.create({
            data: {
                courseId: python.id, title: 'Python Fundamentals — Quiz', type: 'QUIZ', xpReward: 110, orderIndex: 3,
                content: quizContent([
                    { question: 'Which keyword defines a function in Python?', options: ['func', 'define', 'def', 'function'], correctIndex: 2, explanation: 'The "def" keyword is used to define a function in Python.', xpReward: 20 },
                    { question: 'What is the output of print(type(3.14))?', options: ["<class 'int'>", "<class 'float'>", "<class 'str'>", "<class 'number'>"], correctIndex: 1, explanation: '3.14 is a floating-point number, so type() returns float.', xpReward: 25 },
                    { question: 'Which is a valid Python list?', options: ['(1, 2, 3)', '{1, 2, 3}', '[1, 2, 3]', '<1, 2, 3>'], correctIndex: 2, explanation: 'Lists use square brackets []. Tuples use () and sets use {}.', xpReward: 20 },
                    { question: 'What does len([1, 2, 3, 4]) return?', options: ['3', '4', '5', 'Error'], correctIndex: 1, explanation: 'len() returns the number of items. The list has 4 elements.', xpReward: 20 },
                ])
            }
        }),
        prisma.module.create({
            data: {
                courseId: python.id, title: 'Building a Calculator — Simulation', type: 'SIMULATION', xpReward: 50, orderIndex: 4,
                content: {
                    description: 'Walk through building a simple calculator program in Python, step by step.',
                    steps: [
                        { title: 'Getting Input', body: 'First, we use input() to get two numbers from the user. input() returns a string, so we convert to float.', formula: 'num1 = float(input("Enter first number: "))' },
                        { title: 'Choosing Operation', body: 'We ask the user to choose an operation (+, -, *, /) and store it in a variable.', formula: 'op = input("Choose operation (+,-,*,/): ")' },
                        { title: 'Conditional Logic', body: 'Using if/elif/else, we perform the chosen operation on the two numbers.', formula: 'if op == "+": result = num1 + num2' },
                        { title: 'Output Result', body: 'Finally, we display the result using an f-string for clean formatting.', formula: 'print(f"{num1} {op} {num2} = {result}")', observation: 'Congratulations! You\'ve built a working calculator using variables, input, conditionals, and output.' },
                    ]
                }
            }
        }),
    ]);

    // ─── Astronomy ────────────────────────────────────────────
    const astronomyMods = await Promise.all([
        prisma.module.create({ data: { courseId: astronomy.id, title: 'The Inner Planets', type: 'TEXT', content: { body: 'Mercury, Venus, Earth, and Mars are the rocky inner planets of our solar system.\n\nThese terrestrial planets have solid surfaces, relatively thin atmospheres, and are composed primarily of silicate rocks and metals.', keyPoints: ['Mercury has extreme temperature swings and no atmosphere', 'Venus has a runaway greenhouse effect (462°C surface)', 'Earth is the only known planet with liquid water and life', 'Mars has the largest volcano and canyon in the solar system'] }, xpReward: 20, orderIndex: 0 } }),
        prisma.module.create({ data: { courseId: astronomy.id, title: 'The Outer Planets', type: 'TEXT', content: { body: 'Jupiter, Saturn, Uranus, and Neptune are the gas and ice giants. These massive planets have thick atmospheres, ring systems, and many moons.', keyPoints: ['Jupiter has 95 known moons including Europa', 'Saturn\'s rings are made of ice and rock particles', 'Uranus rotates on its side at a 98° tilt', 'Neptune has the strongest winds in the solar system'] }, xpReward: 25, orderIndex: 1 } }),
        prisma.module.create({
            data: {
                courseId: astronomy.id, title: 'Planet Properties — Puzzle', type: 'PUZZLE', xpReward: 40, orderIndex: 2,
                content: {
                    instruction: 'Match each planet with its distinguishing feature.',
                    pairs: [
                        { term: 'Jupiter', definition: 'Largest planet with a Great Red Spot storm' },
                        { term: 'Saturn', definition: 'Famous for its extensive ring system' },
                        { term: 'Mars', definition: 'Known as the Red Planet with Olympus Mons' },
                        { term: 'Venus', definition: 'Hottest planet due to extreme greenhouse effect' },
                    ],
                    shuffledDefinitions: [
                        'Known as the Red Planet with Olympus Mons',
                        'Hottest planet due to extreme greenhouse effect',
                        'Largest planet with a Great Red Spot storm',
                        'Famous for its extensive ring system',
                    ]
                }
            }
        }),
        prisma.module.create({
            data: {
                courseId: astronomy.id, title: 'Solar System — Quiz', type: 'QUIZ', xpReward: 100, orderIndex: 3,
                content: quizContent([
                    { question: 'Which is the largest planet?', options: ['Earth', 'Mars', 'Jupiter', 'Saturn'], correctIndex: 2, explanation: 'Jupiter is more than twice as massive as all other planets combined.', xpReward: 25 },
                    { question: 'What is the closest planet to the Sun?', options: ['Venus', 'Mercury', 'Mars', 'Earth'], correctIndex: 1, explanation: 'Mercury is the smallest and innermost planet.', xpReward: 25 },
                    { question: 'Which planet has the most moons?', options: ['Jupiter', 'Saturn', 'Uranus', 'Neptune'], correctIndex: 1, explanation: 'Saturn has surpassed Jupiter with 146 confirmed moons.', xpReward: 25 },
                ])
            }
        }),
        prisma.module.create({
            data: {
                courseId: astronomy.id, title: 'Scale of the Solar System — Simulation', type: 'SIMULATION', xpReward: 45, orderIndex: 4,
                content: {
                    description: 'Explore the mind-boggling scale of our solar system step by step.',
                    steps: [
                        { title: 'Earth as a Peppercorn', body: 'If the Sun were the size of a bowling ball (21.6 cm), Earth would be a peppercorn (2 mm) placed 23.6 meters away.', observation: 'Even at this tiny scale, the distances are enormous.' },
                        { title: 'Mars and Jupiter', body: 'Mars would be a pinhead 36 m from our bowling-ball Sun. Jupiter would be a chestnut at 122 m — over a football field away!', observation: 'The gap between Mars and Jupiter is where the asteroid belt resides.' },
                        { title: 'The Outer Giants', body: 'Saturn: 226 m away. Uranus: 456 m. Neptune: 715 m — nearly half a mile from the Sun!', observation: 'Light from the Sun takes over 4 hours to reach Neptune.' },
                        { title: 'Nearest Star', body: 'At this scale, the nearest star (Proxima Centauri) would be another bowling ball — 6,270 km away!', formula: '4.24 light-years = ~40 trillion km', observation: 'This puts interstellar travel into dramatic perspective.' },
                    ]
                }
            }
        }),
    ]);

    // ─── Genetics ─────────────────────────────────────────────
    const geneticsMods = await Promise.all([
        prisma.module.create({ data: { courseId: genetics.id, title: 'Mendelian Inheritance', type: 'TEXT', content: { body: 'Gregor Mendel discovered the basic principles of heredity through experiments with pea plants in his monastery garden.\n\nHis laws of segregation and independent assortment explain how traits are passed from parents to offspring through discrete units we now call genes.', keyPoints: ['Genes come in pairs called alleles', 'Dominant alleles mask recessive ones', 'The law of segregation: allele pairs separate during gamete formation', 'Independent assortment: genes on different chromosomes sort independently'] }, xpReward: 30, orderIndex: 0 } }),
        prisma.module.create({
            data: {
                courseId: genetics.id, title: 'DNA Base Pairing — Puzzle', type: 'PUZZLE', xpReward: 40, orderIndex: 1,
                content: {
                    instruction: 'Match each component of DNA with its pair or description.',
                    pairs: [
                        { term: 'Adenine (A)', definition: 'Pairs with Thymine via 2 hydrogen bonds' },
                        { term: 'Cytosine (C)', definition: 'Pairs with Guanine via 3 hydrogen bonds' },
                        { term: 'Deoxyribose', definition: 'The sugar component of the DNA backbone' },
                        { term: 'Phosphate group', definition: 'Links nucleotides together in DNA strand' },
                    ],
                    shuffledDefinitions: [
                        'Links nucleotides together in DNA strand',
                        'Pairs with Thymine via 2 hydrogen bonds',
                        'The sugar component of the DNA backbone',
                        'Pairs with Guanine via 3 hydrogen bonds',
                    ]
                }
            }
        }),
        prisma.module.create({
            data: {
                courseId: genetics.id, title: 'DNA Structure — Quiz', type: 'QUIZ', xpReward: 120, orderIndex: 2,
                content: quizContent([
                    { question: 'What does DNA stand for?', options: ['Deoxyribonucleic Acid', 'Deribonucleic Acid', 'Deoxynucleic Acid', 'Dinucleic Acid'], correctIndex: 0, explanation: 'DNA is the molecule that carries genetic instructions in all living things.', xpReward: 30 },
                    { question: 'Which base pairs with Adenine in DNA?', options: ['Cytosine', 'Guanine', 'Thymine', 'Uracil'], correctIndex: 2, explanation: 'In DNA, Adenine always pairs with Thymine (A-T), and Cytosine pairs with Guanine (C-G).', xpReward: 30 },
                    { question: 'Who is the Father of Genetics?', options: ['Darwin', 'Watson', 'Mendel', 'Crick'], correctIndex: 2, explanation: 'Gregor Mendel is known as the Father of Genetics for his pea plant experiments.', xpReward: 30 },
                ])
            }
        }),
        prisma.module.create({
            data: {
                courseId: genetics.id, title: 'DNA Replication — Simulation', type: 'SIMULATION', xpReward: 55, orderIndex: 3,
                content: {
                    description: 'Walk through the process of DNA replication — how cells copy their genetic material.',
                    steps: [
                        { title: 'Unwinding', body: 'The enzyme helicase unzips the DNA double helix by breaking the hydrogen bonds between base pairs, creating a replication fork.', observation: 'The two strands separate like a zipper being pulled apart.' },
                        { title: 'Priming', body: 'Primase adds short RNA primers to provide a starting point for DNA synthesis. DNA polymerase cannot start from scratch — it needs a primer.', formula: 'RNA Primer → 3\' end → DNA Polymerase starts' },
                        { title: 'Building New Strands', body: 'DNA polymerase III reads the template strand and adds complementary nucleotides. A pairs with T, C pairs with G, following Chargaff\'s rules.', formula: 'A↔T, C↔G', observation: 'The leading strand is synthesized continuously; the lagging strand is synthesized in fragments (Okazaki fragments).' },
                        { title: 'Proofreading', body: 'DNA polymerase has a built-in proofreading function. It checks each added nucleotide and corrects errors, achieving an incredibly low error rate.', formula: 'Error rate: ~1 in 10⁹ nucleotides', observation: 'This proofreading ensures genetic information is copied accurately across generations.' },
                    ]
                }
            }
        }),
    ]);

    // ─── AI ───────────────────────────────────────────────────
    const aiMods = await Promise.all([
        prisma.module.create({ data: { courseId: ai.id, title: 'What is Machine Learning?', type: 'TEXT', content: { body: 'Machine Learning is a subset of AI that focuses on building systems that learn from data rather than being explicitly programmed.\n\nThere are three main types: supervised learning (labeled data), unsupervised learning (finding patterns), and reinforcement learning (learning through rewards).', keyPoints: ['ML algorithms improve through experience/data', 'Supervised learning: classification and regression', 'Unsupervised learning: clustering and dimensionality reduction', 'Reinforcement learning: an agent learns by trial and error'] }, xpReward: 40, orderIndex: 0 } }),
        prisma.module.create({
            data: {
                courseId: ai.id, title: 'AI Terminology — Puzzle', type: 'PUZZLE', xpReward: 45, orderIndex: 1,
                content: {
                    instruction: 'Match each AI concept with its definition.',
                    pairs: [
                        { term: 'Neural Network', definition: 'Computing system inspired by biological brain neurons' },
                        { term: 'Training Data', definition: 'Dataset used to teach a machine learning model' },
                        { term: 'Overfitting', definition: 'Model memorizes training data but fails on new data' },
                        { term: 'Gradient Descent', definition: 'Optimization algorithm that minimizes the loss function' },
                    ],
                    shuffledDefinitions: [
                        'Optimization algorithm that minimizes the loss function',
                        'Computing system inspired by biological brain neurons',
                        'Model memorizes training data but fails on new data',
                        'Dataset used to teach a machine learning model',
                    ]
                }
            }
        }),
        prisma.module.create({
            data: {
                courseId: ai.id, title: 'AI Basics — Quiz', type: 'QUIZ', xpReward: 150, orderIndex: 2,
                content: quizContent([
                    { question: 'What is a Neural Network modeled after?', options: ['Computer circuits', 'The human brain', 'Social networks', 'Tree structures'], correctIndex: 1, explanation: 'Neural networks are inspired by biological neural networks of animal brains.', xpReward: 40 },
                    { question: 'Which type of ML uses labeled data?', options: ['Unsupervised', 'Reinforcement', 'Supervised', 'Transfer'], correctIndex: 2, explanation: 'Supervised learning uses labeled input-output pairs to learn mappings.', xpReward: 35 },
                    { question: 'What is the purpose of a loss function?', options: ['Speed up training', 'Measure prediction error', 'Generate data', 'Visualize results'], correctIndex: 1, explanation: 'A loss function quantifies how far predictions are from actual values.', xpReward: 35 },
                ])
            }
        }),
        prisma.module.create({
            data: {
                courseId: ai.id, title: 'Training a Classifier — Simulation', type: 'SIMULATION', xpReward: 60, orderIndex: 3,
                content: {
                    description: 'Experience how a machine learning classifier is trained to recognize cats vs. dogs.',
                    steps: [
                        { title: 'Data Collection', body: 'We gather 10,000 labeled images: 5,000 cats and 5,000 dogs. Each image is paired with its correct label. The data is split: 80% training, 20% testing.', observation: 'More diverse data leads to better generalization.' },
                        { title: 'Feature Extraction', body: 'The model uses convolutional layers to detect patterns: edges, textures, shapes. Early layers detect simple features; deeper layers detect complex ones like ears and snouts.', observation: 'Lower layers learn edges; higher layers learn animal features.' },
                        { title: 'Training Loop', body: 'For each batch of images, the model makes predictions, calculates the loss (how wrong it was), and adjusts its weights using backpropagation.', formula: 'weights = weights - learning_rate × gradient', observation: 'The loss decreases with each epoch as the model improves.' },
                        { title: 'Evaluation', body: 'We test the model on the 20% of images it has never seen. Our model achieves 94% accuracy. We analyze misclassifications to understand weaknesses.', formula: 'Accuracy = 94.2%', observation: 'The model occasionally confuses certain dog breeds with cats and vice versa.' },
                    ]
                }
            }
        }),
    ]);

    // ─── Renewable Energy ─────────────────────────────────────
    const energyMods = await Promise.all([
        prisma.module.create({ data: { courseId: energy.id, title: 'Solar Power', type: 'TEXT', content: { body: 'Photovoltaic (PV) cells convert sunlight directly into electricity using the photoelectric effect.\n\nWhen photons hit a silicon semiconductor, they knock electrons loose, creating a flow of current. Solar panels combine many PV cells to generate usable power.', keyPoints: ['Solar cells use semiconductors (usually silicon)', 'Modern panels achieve 20-25% efficiency', 'Solar is now the cheapest electricity source in most countries', 'Energy can be stored in batteries for nighttime use'] }, xpReward: 25, orderIndex: 0 } }),
        prisma.module.create({ data: { courseId: energy.id, title: 'Wind & Hydro Power', type: 'TEXT', content: { body: 'Wind turbines convert kinetic energy from wind into electricity through a generator. Hydroelectric dams use falling water to spin turbines.\n\nBoth are reliable, mature technologies that produce zero emissions during operation.', keyPoints: ['Wind turbines can exceed 200m in height', 'Hydropower provides ~16% of global electricity', 'Both technologies have minimal operating costs', 'Environmental impacts include wildlife and ecosystem effects'] }, xpReward: 25, orderIndex: 1 } }),
        prisma.module.create({
            data: {
                courseId: energy.id, title: 'Energy Sources — Puzzle', type: 'PUZZLE', xpReward: 35, orderIndex: 2,
                content: {
                    instruction: 'Match each energy source with its key characteristic.',
                    pairs: [
                        { term: 'Solar', definition: 'Converts photons to electricity via semiconductors' },
                        { term: 'Wind', definition: 'Uses kinetic energy of air currents to spin turbines' },
                        { term: 'Geothermal', definition: 'Harnesses heat from Earth\'s interior' },
                        { term: 'Hydroelectric', definition: 'Uses gravitational potential energy of water' },
                    ],
                    shuffledDefinitions: [
                        'Uses gravitational potential energy of water',
                        'Converts photons to electricity via semiconductors',
                        'Harnesses heat from Earth\'s interior',
                        'Uses kinetic energy of air currents to spin turbines',
                    ]
                }
            }
        }),
        prisma.module.create({
            data: {
                courseId: energy.id, title: 'Sustainability — Quiz', type: 'QUIZ', xpReward: 100, orderIndex: 3,
                content: quizContent([
                    { question: 'Which is a renewable resource?', options: ['Coal', 'Natural Gas', 'Wind', 'Nuclear'], correctIndex: 2, explanation: 'Wind is an inexhaustible resource that can be harnessed for power.', xpReward: 25 },
                    { question: 'What is a carbon footprint?', options: ['Size of a coal mine', 'Total greenhouse gas emissions', 'Weight of carbon atoms', 'Forest coverage area'], correctIndex: 1, explanation: 'A carbon footprint is the total CO₂ and other greenhouse gases emitted by a person, event, or product.', xpReward: 25 },
                    { question: 'Which country leads in solar energy capacity?', options: ['USA', 'Germany', 'China', 'India'], correctIndex: 2, explanation: 'China leads globally with over 400 GW of installed solar capacity.', xpReward: 25 },
                ])
            }
        }),
        prisma.module.create({
            data: {
                courseId: energy.id, title: 'Solar Panel Installation — Simulation', type: 'SIMULATION', xpReward: 50, orderIndex: 4,
                content: {
                    description: 'Design and evaluate a residential solar panel installation step by step.',
                    steps: [
                        { title: 'Energy Audit', body: 'First, we assess the household\'s energy consumption. The average US home uses about 10,500 kWh per year, or roughly 29 kWh per day.', formula: 'Daily usage ≈ 29 kWh' },
                        { title: 'Panel Sizing', body: 'Each solar panel produces about 400W. With 5 peak sun hours per day, one panel generates ~2 kWh/day. We need 15 panels for this home.', formula: '29 kWh ÷ 2 kWh/panel = ~15 panels', observation: 'This requires approximately 25 m² of roof space.' },
                        { title: 'Orientation', body: 'In the Northern Hemisphere, panels should face south at a tilt angle equal to the latitude. This maximizes annual energy capture.', observation: 'A south-facing roof at 30-35° tilt is ideal for most US locations.' },
                        { title: 'Cost & Savings', body: 'A 6 kW system costs roughly $12,000 after tax credits. With $0.13/kWh electricity cost, it saves about $1,365 per year, paying for itself in ~9 years.', formula: 'Payback = $12,000 ÷ $1,365/year ≈ 8.8 years', observation: 'After payback, the system generates free electricity for 15-20 more years!' },
                    ]
                }
            }
        }),
    ]);

    console.log('✅ Created enriched modules with TEXT, QUIZ, PUZZLE, and SIMULATION types for all 8 courses');

    // ── 4. Enrollments ───────────────────────────────────────
    await Promise.all([
        prisma.enrollment.create({ data: { userId: student.id, courseId: physics.id } }),
        prisma.enrollment.create({ data: { userId: student.id, courseId: python.id } }),
        prisma.enrollment.create({ data: { userId: emma.id, courseId: physics.id } }),
        prisma.enrollment.create({ data: { userId: emma.id, courseId: calculus.id } }),
        prisma.enrollment.create({ data: { userId: liam.id, courseId: calculus.id } }),
        prisma.enrollment.create({ data: { userId: liam.id, courseId: python.id } }),
        prisma.enrollment.create({ data: { userId: sophia.id, courseId: chemistry.id } }),
        prisma.enrollment.create({ data: { userId: noah.id, courseId: python.id } }),
    ]);
    console.log('✅ Created enrollments');

    // ── 5. Classrooms ────────────────────────────────────────
    const classroom1 = await prisma.classroom.create({
        data: { name: 'AP Physics — Period 3', code: 'PHY3A', teacherId: teacher.id, courseId: physics.id }
    });
    const classroom2 = await prisma.classroom.create({
        data: { name: 'Intro Python — Morning', code: 'PY101', teacherId: teacher.id, courseId: python.id }
    });
    console.log('✅ Created 2 classrooms');

    // ── 6. Classroom Members ─────────────────────────────────
    await Promise.all([
        prisma.classroomMember.create({ data: { userId: student.id, classroomId: classroom1.id } }),
        prisma.classroomMember.create({ data: { userId: emma.id, classroomId: classroom1.id } }),
        prisma.classroomMember.create({ data: { userId: liam.id, classroomId: classroom1.id } }),
        prisma.classroomMember.create({ data: { userId: sophia.id, classroomId: classroom1.id } }),
        prisma.classroomMember.create({ data: { userId: noah.id, classroomId: classroom2.id } }),
        prisma.classroomMember.create({ data: { userId: student.id, classroomId: classroom2.id } }),
        prisma.classroomMember.create({ data: { userId: olivia.id, classroomId: classroom2.id } }),
    ]);
    console.log('✅ Created classroom memberships');

    // ── 7. Classroom Posts ───────────────────────────────────
    await Promise.all([
        prisma.classroomPost.create({
            data: {
                classroomId: classroom1.id, authorId: teacher.id,
                content: 'Welcome to AP Physics! Our first module on Quantum Mechanics is now available. Please complete it before our next session. 🚀',
                createdAt: new Date(Date.now() - 3 * 86400000),
            }
        }),
        prisma.classroomPost.create({
            data: {
                classroomId: classroom1.id, authorId: teacher.id,
                content: 'Special Relativity Quiz is now LIVE! 🎯 You have 5 questions. Good luck! Click "Quizzes" tab to start.',
                createdAt: new Date(Date.now() - 86400000),
            }
        }),
        prisma.classroomPost.create({
            data: {
                classroomId: classroom1.id, authorId: student.id,
                content: 'Does anyone have notes from the wave-particle duality discussion? I missed part of the lecture.',
                createdAt: new Date(Date.now() - 43200000),
            }
        }),
        prisma.classroomPost.create({
            data: {
                classroomId: classroom1.id, authorId: emma.id,
                content: 'I scored 100% on the quiz! The explanation on time dilation was really helpful. 🎉',
                createdAt: new Date(Date.now() - 7200000),
            }
        }),
        prisma.classroomPost.create({
            data: {
                classroomId: classroom2.id, authorId: teacher.id,
                content: 'Welcome to Intro Python! Install Python 3.x and VS Code before our first session. Links in the module.',
                createdAt: new Date(Date.now() - 2 * 86400000),
            }
        }),
        prisma.classroomPost.create({
            data: {
                classroomId: classroom2.id, authorId: noah.id,
                content: 'Quick question — what is the difference between a list and a tuple?',
                createdAt: new Date(Date.now() - 3600000),
            }
        }),
    ]);
    console.log('✅ Created classroom posts');

    // ── 8. Progress (some completed modules) ─────────────────
    await Promise.all([
        prisma.progress.create({ data: { userId: student.id, moduleId: physicsMods[0].id, score: 100, completed: true, xpEarned: 30 } }),
        prisma.progress.create({ data: { userId: student.id, moduleId: physicsMods[1].id, score: 100, completed: true, xpEarned: 35 } }),
        prisma.progress.create({ data: { userId: emma.id, moduleId: physicsMods[0].id, score: 100, completed: true, xpEarned: 30 } }),
        prisma.progress.create({ data: { userId: emma.id, moduleId: physicsMods[1].id, score: 100, completed: true, xpEarned: 35 } }),
        prisma.progress.create({ data: { userId: emma.id, moduleId: physicsMods[2].id, score: 100, completed: true, xpEarned: 150 } }),
        prisma.progress.create({ data: { userId: liam.id, moduleId: calculusMods[0].id, score: 90, completed: true, xpEarned: 30 } }),
        prisma.progress.create({ data: { userId: student.id, moduleId: pythonMods[0].id, score: 100, completed: true, xpEarned: 20 } }),
    ]);
    console.log('✅ Created progress records');

    // ── 9. Achievements ──────────────────────────────────────
    const achievements = await Promise.all([
        prisma.achievement.create({ data: { name: 'First Steps', description: 'Complete your first module', icon: '🌟', criteria: { type: 'module_complete', value: 1 } } }),
        prisma.achievement.create({ data: { name: 'Dedicated Learner', description: 'Complete 5 modules', icon: '📘', criteria: { type: 'module_complete', value: 5 } } }),
        prisma.achievement.create({ data: { name: 'Knowledge Seeker', description: 'Complete 10 modules', icon: '📖', criteria: { type: 'module_complete', value: 10 } } }),
        prisma.achievement.create({ data: { name: 'Module Master', description: 'Complete 20 modules', icon: '🏅', criteria: { type: 'module_complete', value: 20 } } }),
        prisma.achievement.create({ data: { name: 'Quiz Whiz', description: 'Complete 3 quizzes', icon: '📝', criteria: { type: 'quiz_count', value: 3 } } }),
        prisma.achievement.create({ data: { name: 'Quiz Master', description: 'Complete 8 quizzes', icon: '🎯', criteria: { type: 'quiz_count', value: 8 } } }),
        prisma.achievement.create({ data: { name: 'Puzzle Solver', description: 'Complete 3 puzzles', icon: '🧩', criteria: { type: 'puzzle_count', value: 3 } } }),
        prisma.achievement.create({ data: { name: 'Puzzle Pro', description: 'Complete 8 puzzles', icon: '🧠', criteria: { type: 'puzzle_count', value: 8 } } }),
        prisma.achievement.create({ data: { name: 'Lab Rat', description: 'Complete 3 simulations', icon: '🔬', criteria: { type: 'simulation_count', value: 3 } } }),
        prisma.achievement.create({ data: { name: 'XP Climber', description: 'Earn 500 XP total', icon: '⚡', criteria: { type: 'xp_total', value: 500 } } }),
        prisma.achievement.create({ data: { name: 'XP Champion', description: 'Earn 2,000 XP total', icon: '💎', criteria: { type: 'xp_total', value: 2000 } } }),
        prisma.achievement.create({ data: { name: 'Rising Star', description: 'Reach Level 3', icon: '⭐', criteria: { type: 'level_reached', value: 3 } } }),
        prisma.achievement.create({ data: { name: 'Scholar', description: 'Reach Level 5', icon: '🎓', criteria: { type: 'level_reached', value: 5 } } }),
        prisma.achievement.create({ data: { name: 'Einstein', description: 'Reach Level 8', icon: '🪐', criteria: { type: 'level_reached', value: 8 } } }),
        prisma.achievement.create({ data: { name: 'Legend', description: 'Reach Level 10', icon: '👑', criteria: { type: 'level_reached', value: 10 } } }),
    ]);
    console.log(`✅ Created ${achievements.length} achievements`);

    // ── 10. Unlock some achievements for demo student ────────
    await Promise.all([
        prisma.userAchievement.create({ data: { userId: student.id, achievementId: achievements[0].id } }), // First Steps
        prisma.userAchievement.create({ data: { userId: student.id, achievementId: achievements[2].id } }), // Rising Star (level 5)
        prisma.userAchievement.create({ data: { userId: student.id, achievementId: achievements[3].id } }), // XP Climber
        prisma.userAchievement.create({ data: { userId: emma.id, achievementId: achievements[0].id } }),
        prisma.userAchievement.create({ data: { userId: emma.id, achievementId: achievements[1].id } }), // Perfect Score
        prisma.userAchievement.create({ data: { userId: emma.id, achievementId: achievements[2].id } }),
        prisma.userAchievement.create({ data: { userId: emma.id, achievementId: achievements[3].id } }),
        prisma.userAchievement.create({ data: { userId: emma.id, achievementId: achievements[6].id } }), // Einstein
    ]);
    console.log('✅ Unlocked achievements for demo users');

    // ── Summary ───────────────────────────────────────────────
    console.log('\n🎉 Seed complete!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`👤  Demo student:  student@hexaacademy.com  (id=1)`);
    console.log(`👤  Demo teacher:  teacher@hexaacademy.com  (id=2)`);
    console.log(`👤  Demo admin:    admin@hexaacademy.com    (id=3)`);
    console.log(`📚  Courses:       ${courses.length}`);
    console.log(`📖  Modules:       ${physicsMods.length + calculusMods.length + chemMods.length + pythonMods.length} (including 4 quiz modules)`);
    console.log(`🏫  Classrooms:    2`);
    console.log(`🏆  Achievements:  ${achievements.length}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\nDev bypass IDs for header X-Dev-User-Id:');
    console.log('  Student: 1  |  Teacher: 2  |  Admin: 3');
}

main()
    .catch(err => {
        console.error('❌ Seed failed:', err);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());
