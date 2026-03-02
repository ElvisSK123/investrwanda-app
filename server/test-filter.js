const fs = require('fs');
const opts = JSON.parse(fs.readFileSync('out.json', 'utf8'));

console.log(opts.map(opt => ({
    id: opt.id,
    title: opt.title,
    status: opt.status,
    sector: opt.category || opt.sector || 'Agriculture',
    type: opt.investmentType || opt.type || 'Startup',
    location: opt.location || opt.province || 'All',
    budget: opt.funding_needed || opt.asking_price || 0
})));
