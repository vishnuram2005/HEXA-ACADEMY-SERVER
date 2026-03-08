const fetch = require('node-fetch');

async function testSignup() {
    const baseUrl = 'http://localhost:5000/api';
    const devUserId = 1; // Existing user to bypass auth

    // Simulate signup metadata
    const metadata = {
        role: 'TEACHER',
        name: 'Test Teacher Final',
        department: 'Science',
        specialization: 'Quantum Physics'
    };

    console.log('Testing apiLogin with metadata:', metadata);

    try {
        const res = await fetch(`${baseUrl}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer dev-bypass',
                'X-Dev-User-Id': '1' // Using user 1 to act as the authenticated user for this test
            },
            body: JSON.stringify(metadata)
        });

        const data = await res.json();
        console.log('Response Status:', res.status);
        console.log('Response Data:', JSON.stringify(data, null, 2));
    } catch (err) {
        console.error('Fetch error:', err);
    }
}

testSignup();
