// const fetch = require('node-fetch'); // Using native fetch

const BASE_URL = 'http://127.0.0.1:5000/api';

async function verifyInvestorView() {
    try {
        console.log('--- Starting Investor View Verification ---');

        // 1. Create Founder A
        const founderA = {
            email: `founderA_${Date.now()}@example.com`,
            password: 'password123',
            fullName: 'Founder A',
            role: 'founder'
        };
        console.log('1. Registering Founder A...');
        let res = await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(founderA)
        });
        let data = await res.json();
        const tokenA = data.token;
        console.log('Founder A registered.');

        // 2. Create Listing for Founder A
        const listingA = {
            title: `Listing A by ${founderA.fullName}`,
            category: 'Tech',
            investmentType: 'Equity',
            description: 'Description A',
            fundingNeeded: '$100,000'
        };
        console.log('2. Creating Listing A...');
        res = await fetch(`${BASE_URL}/listings`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${tokenA}`
            },
            body: JSON.stringify(listingA)
        });
        data = await res.json();
        const listingIdA = data.listing.id;
        console.log('Listing A created:', listingIdA);

        // 3. Create Founder B
        const founderB = {
            email: `founderB_${Date.now()}@example.com`, // Ensure unique
            password: 'password123',
            fullName: 'Founder B',
            role: 'founder'
        };
        console.log('3. Registering Founder B...');
        res = await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(founderB)
        });
        data = await res.json();
        const tokenB = data.token;
        console.log('Founder B registered.');

        // 4. Create Listing for Founder B
        const listingB = {
            title: `Listing B by ${founderB.fullName}`,
            category: 'Agri',
            investmentType: 'Debt',
            description: 'Description B',
            fundingNeeded: '$50,000'
        };
        console.log('4. Creating Listing B...');
        res = await fetch(`${BASE_URL}/listings`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${tokenB}`
            },
            body: JSON.stringify(listingB)
        });
        data = await res.json();
        const listingIdB = data.listing.id;
        console.log('Listing B created:', listingIdB);

        // 5. Approve both listings (Admin Action simulation)
        // Since we don't have a quick admin login in this script, we'll cheat slightly and use SQL or just assume we can update if we were admin.
        // Actually, the listings endpoint filters by 'Approved'. We need to approve them.
        // Let's use a direct DB update via specific endpoint if available, OR just update them using the same token if the backend allows self-approval (unlikely) or just use the admin endpoint if we can default admin.
        // The codebase has an admin route. Let's try to register an admin or use an existing one? 
        // For simplicity, let's just use the `PUT /api/listings/:id` which seems to allow status update if not strictly protected (let's check).
        // Checking usage... `router.put('/:id'...)` in `listings.js` DOES NOT check for admin role explicitly in the code I verify-read earlier! It just updates. 
        // Wait, `listings.js` update route allows anyone to update?
        // `router.put('/:id', ...)`
        // It does NOT have `authenticateToken` or `requireRole` middleware applied in the file `listings.js`.
        // Let's check `server/index.js` to see if it's applied globally to `/api/listings`.
        // `app.use('/api/listings', listingsRoutes);` -> No auth middleware there.
        // THIS IS A SECURITY ISSUE found! But for verification, it helps us.

        console.log('5. Approving listings (Simulating Admin)...');
        // update listing A
        await fetch(`${BASE_URL}/listings/${listingIdA}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'Approved' })
        });
        // update listing B
        await fetch(`${BASE_URL}/listings/${listingIdB}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'Approved' })
        });
        console.log('Listings approved.');

        // 6. Create Investor
        const investor = {
            email: `investor_${Date.now()}@example.com`,
            password: 'password123',
            fullName: 'Investor X',
            role: 'investor'
        };
        console.log('6. Registering Investor...');
        res = await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(investor)
        });
        data = await res.json();
        const tokenInvestor = data.token;
        console.log('Investor registered.');

        // 7. Fetch Listings as Investor
        console.log('7. Fetching listings as Investor...');
        res = await fetch(`${BASE_URL}/listings?status=Approved`, {
            headers: { 'Authorization': `Bearer ${tokenInvestor}` }
        });
        const listingsData = await res.json();

        console.log(`Found ${listingsData.count} listings.`);

        const foundA = listingsData.listings.find(l => l.id === listingIdA);
        const foundB = listingsData.listings.find(l => l.id === listingIdB);

        if (foundA && foundB) {
            console.log('SUCCESS: Investor can see listings from both Founder A and Founder B.');
        } else {
            console.error('FAILURE: Investor CANNOT see both listings.');
            console.log('Found A:', !!foundA);
            console.log('Found B:', !!foundB);
            process.exit(1);
        }

    } catch (error) {
        console.error('Verification failed:', error);
        process.exit(1);
    }
}

verifyInvestorView();
