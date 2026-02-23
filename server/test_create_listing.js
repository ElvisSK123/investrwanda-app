const axios = require('axios');

async function testCreateListing() {
    try {
        const payload = {
            title: "Test Listing",
            category: "Agriculture",
            investmentType: "Startup",
            minimumInvestment: "10000",
            duration: "5 Years",
            description: "Test description"
        };
        const res = await axios.post('http://localhost:5000/api/listings', payload);
        console.log("Success:", res.data);
    } catch (e) {
        console.error("Error:", e.response ? e.response.data : e.message);
    }
}

testCreateListing();
