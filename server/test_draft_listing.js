const axios = require('axios');

async function testDraftListing() {
    try {
        const payload = {
            title: "My Incomplete Idea",
            description: "Just a draft..."
        };
        const res = await axios.post('http://localhost:5000/api/listings/draft', payload);
        console.log("Success:", res.data);
    } catch (e) {
        console.error("Error:", e.response ? JSON.stringify(e.response.data, null, 2) : e.message);
    }
}

testDraftListing();
