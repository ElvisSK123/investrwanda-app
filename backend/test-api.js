const http = require('http');
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';
http.get(`${BACKEND_URL}/api/listings`, (resp) => {
    let data = '';
    resp.on('data', (chunk) => { data += chunk; });
    resp.on('end', () => {
        const res = JSON.parse(data);
        console.log(`Total listings returned: ${res.count}`);
        const last3 = res.listings.slice(0, 3).map(l => ({ id: l.id, title: l.title, status: l.status }));
        console.log(JSON.stringify(last3, null, 2));
    });
}).on("error", (err) => {
    console.log("Error: " + err.message);
});
