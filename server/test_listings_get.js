const axios = require('axios');

async function testApi() {
    try {
        const res = await axios.get('http://localhost:5000/api/listings');
        if (res.data.listings && res.data.listings.length > 0) {
            console.log("Sample Listing:", {
                id: res.data.listings[0].id,
                title: res.data.listings[0].title,
                founder_id: res.data.listings[0].founder_id,
                founderId: res.data.listings[0].founderId
            });
        }
    } catch (e) {
        console.error("Error:", e.message);
    }
}

testApi();
