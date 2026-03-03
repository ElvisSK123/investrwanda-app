const http = require('http');

http.get('http://localhost:5000/api/listings', (resp) => {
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
