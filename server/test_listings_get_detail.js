const axios = require('axios');

async function testApi() {
    try {
        const resList = await axios.get('http://localhost:5000/api/listings');
        if (resList.data.listings && resList.data.listings.length > 0) {
            const firstId = resList.data.listings[0].id;
            console.log("Fetching listing ID:", firstId);
            const res = await axios.get(`http://localhost:5000/api/listings/${firstId}`);
            console.log("Detail Listing:", {
                id: res.data.listing.id,
                title: res.data.listing.title,
                founder_id: res.data.listing.founder_id,
                founderId: res.data.listing.founderId
            });
        }
    } catch (e) {
        console.error("Error:", e.message);
    }
}

testApi();
