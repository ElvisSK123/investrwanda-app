// Using native fetch (Node 18+)

const BASE_URL = 'http://127.0.0.1:5000/api';

async function runVerification() {
    try {
        // 1. Register/Login a test founder
        const timestamp = Date.now();
        const email = `testfounder_${timestamp}@example.com`;
        const password = 'password123';

        console.log(`1. Registering/Logging in as ${email}...`);

        // Try login first (in case running multiple times) - actually just register new one to be clean
        let response = await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                full_name: 'Test Founder',
                email,
                password,
                role: 'founder'
            })
        });

        let data = await response.json();

        if (!response.ok) {
            console.log('Registration failed, trying login...');
            response = await fetch(`${BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            data = await response.json();
        }

        if (!data.token) {
            throw new Error('Authentication failed: ' + JSON.stringify(data));
        }

        const token = data.token;
        console.log('Authentication successful.');

        // 2. Update Profile
        console.log('2. Updating Profile (Phone, Location, Bio)...');
        response = await fetch(`${BASE_URL}/auth/me`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                location: 'Kigali Innovation City',
                phone: '+250 788 888 888',
                bio: 'Building the future of logistics in Rwanda.'
            })
        });

        const profile = await response.json();
        console.log('Profile Updated:', {
            location: profile.location,
            phone: profile.phone,
            bio: profile.bio
        });

        if (profile.location !== 'Kigali Innovation City') throw new Error('Location update failed');

        // 3. Fetch Analytics
        console.log('3. Fetching Analytics...');
        response = await fetch(`${BASE_URL}/analytics/founder`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) {
            const text = await response.text();
            throw new Error(`Analytics fetch failed: ${response.status} ${response.statusText} - ${text}`);
        }

        const analytics = await response.json();
        console.log('Analytics fetched:', analytics.summary);

        if (!analytics.summary || analytics.summary.views === undefined) {
            throw new Error('Analytics structure invalid');
        }

        console.log('VERIFICATION SUCCESSFUL: Profile update and Analytics fetch working.');

    } catch (error) {
        console.error('VERIFICATION FAILED:', error);
        process.exit(1);
    }
}

runVerification();
