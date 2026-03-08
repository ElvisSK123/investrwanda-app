 const http = require('http');
const fs = require('fs');

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://investrwanda-app-production.up.railway.app';

http.get(`${BACKEND_URL}/api/listings`, (resp) => {
    let data = '';
    resp.on('data', (chunk) => { data += chunk; });
    resp.on('end', () => {
        const res = JSON.parse(data);
        const simplified = res.listings.slice(0, 5).map(l => ({ id: l.id, title: l.title, status: l.status }));
        fs.writeFileSync('out.json', JSON.stringify(simplified, null, 2), 'utf8');
        console.log('Wrote out.json');
    });
}).on("error", (err) => {
    console.log("Error: " + err.message);
});
