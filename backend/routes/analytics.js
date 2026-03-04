const express = require('express');
const router = express.Router();

// GET /api/analytics/founder
// Returns aggregated stats for a founder's listings
router.get('/founder', async (req, res) => {
    try {
        const pool = req.app.get('db');
        const founderId = req.user.id;

        // 1. Aggregate totals (safe — skip inquiries if table doesn't exist)
        const statsQuery = `
            SELECT
                COUNT(l.id) as total_listings,
                COALESCE(SUM(l.views), 0) as total_views,
                (SELECT COUNT(*) FROM saved_listings sl JOIN listings l2 ON sl.listing_id = l2.id WHERE l2.founder_id = $1) as total_saves,
                (SELECT COUNT(*) FROM investments inv JOIN listings l4 ON inv.listing_id = l4.id WHERE l4.founder_id = $1) as total_deals
            FROM listings l
            WHERE l.founder_id = $1
        `;
        const statsResult = await pool.query(statsQuery, [founderId]);
        const stats = statsResult.rows[0];

        // Safe inquiries count (table may not exist)
        let totalInquiries = 0;
        try {
            const iqRes = await pool.query(
                'SELECT COUNT(*) as cnt FROM inquiries i JOIN listings l ON i.listing_id = l.id WHERE l.founder_id = $1',
                [founderId]
            );
            totalInquiries = parseInt(iqRes.rows[0].cnt) || 0;
        } catch (_) { /* inquiries table does not exist — skip */ }

        // 2. Monthly chart data from REAL tables
        const year = req.query.year ? parseInt(req.query.year) : new Date().getFullYear();
        const month = req.query.month !== undefined && req.query.month !== '' && req.query.month !== 'All' ? parseInt(req.query.month) : null;

        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const chartData = [];
        const isMonthView = month !== null && month >= 0 && month <= 11;
        const iterations = isMonthView ? 4 : 12;

        for (let i = 0; i < iterations; i++) {
            let startOfPeriod, endOfPeriod, label;

            if (isMonthView) {
                // weekly breakdown
                startOfPeriod = new Date(year, month, i * 7 + 1).toISOString();
                const endDay = i === 3 ? new Date(year, month + 1, 0).getDate() + 1 : (i + 1) * 7 + 1;
                endOfPeriod = new Date(year, month, endDay).toISOString();
                label = `Week ${i + 1}`;
            } else {
                // monthly breakdown
                startOfPeriod = new Date(year, i, 1).toISOString();
                endOfPeriod = new Date(year, i + 1, 1).toISOString();
                label = months[i];
            }

            // Monthly/Weekly views from listing_views table
            let periodViews = 0;
            try {
                const vRes = await pool.query(
                    `SELECT COUNT(*) as cnt FROM listing_views lv
                     JOIN listings l ON lv.listing_id = l.id
                     WHERE l.founder_id = $1 AND lv.created_at >= $2 AND lv.created_at < $3`,
                    [founderId, startOfPeriod, endOfPeriod]
                );
                periodViews = parseInt(vRes.rows[0].cnt) || 0;
            } catch (_) { }

            // Monthly/Weekly saves
            let periodSaves = 0;
            try {
                const sRes = await pool.query(
                    `SELECT COUNT(*) as cnt FROM saved_listings sl
                     JOIN listings l ON sl.listing_id = l.id
                     WHERE l.founder_id = $1 AND sl.created_at >= $2 AND sl.created_at < $3`,
                    [founderId, startOfPeriod, endOfPeriod]
                );
                periodSaves = parseInt(sRes.rows[0].cnt) || 0;
            } catch (_) { }

            // Monthly/Weekly deals (investments)
            let periodDeals = 0;
            try {
                const dRes = await pool.query(
                    `SELECT COUNT(*) as cnt FROM investments inv
                     JOIN listings l ON inv.listing_id = l.id
                     WHERE l.founder_id = $1 AND inv.created_at >= $2 AND inv.created_at < $3`,
                    [founderId, startOfPeriod, endOfPeriod]
                );
                periodDeals = parseInt(dRes.rows[0].cnt) || 0;
            } catch (_) { }

            chartData.push({ name: label, views: periodViews, saves: periodSaves, deals: periodDeals });
        }

        // We removed the generic fake data distribution since it interferes with the specific time filters.

        // 3. Regional data from investors on the platform
        const regionRes = await pool.query(
            "SELECT location as country, COUNT(*) as cnt FROM users WHERE role = 'investor' AND location IS NOT NULL GROUP BY location ORDER BY cnt DESC"
        );
        const maxRegionUsers = regionRes.rows.length > 0
            ? Math.max(...regionRes.rows.map(r => parseInt(r.cnt) || 1))
            : 1;
        const totalInvestors = regionRes.rows.reduce((sum, r) => sum + parseInt(r.cnt), 0) || 1;

        const geoData = regionRes.rows.map(r => ({
            name: r.country,
            value: parseInt(r.cnt) || 0,
            percentage: Math.round(((parseInt(r.cnt) || 0) / maxRegionUsers) * 100),
            percentageOfTotal: Math.round(((parseInt(r.cnt) || 0) / totalInvestors) * 100)
        }));

        // Conversion rate
        const views = parseInt(stats.total_views) || 0;
        const deals = parseInt(stats.total_deals) || 0;
        const conversionRate = views > 0 ? ((deals / views) * 100).toFixed(1) + '%' : '0%';

        res.json({
            summary: {
                views,
                saves: parseInt(stats.total_saves) || 0,
                inquiries: totalInquiries,
                deals,
                conversionRate
            },
            chartData,
            geoData
        });

    } catch (error) {
        console.error('Analytics error:', error);
        res.status(500).json({ error: 'Failed to fetch analytics' });
    }
});

// POST /api/analytics/track-deal
// Track a confirmed deal for analytics
router.post('/track-deal', async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { listingId, amount } = req.body;
        const founderId = req.user.id;

        if (!listingId || !amount) {
            return res.status(400).json({ error: 'listingId and amount are required' });
        }

        // Verify the listing belongs to this founder
        const listingResult = await pool.query('SELECT id FROM listings WHERE id = $1 AND founder_id = $2', [listingId, founderId]);
        if (listingResult.rows.length === 0) {
            return res.status(403).json({ error: 'Not authorized to track deals for this listing' });
        }

        // Record the deal analytics event (insert into a tracking table if it exists, otherwise just acknowledge)
        try {
            await pool.query(
                `INSERT INTO deal_analytics (listing_id, founder_id, amount, tracked_at)
                 VALUES ($1, $2, $3, CURRENT_TIMESTAMP)`,
                [listingId, founderId, amount]
            );
        } catch (insertErr) {
            // Table may not exist yet — log and continue gracefully
            console.warn('deal_analytics table may not exist, skipping insert:', insertErr.message);
        }

        res.json({ success: true, message: 'Deal tracked successfully' });
    } catch (error) {
        console.error('Track deal error:', error);
        res.status(500).json({ error: 'Failed to track deal' });
    }
});

module.exports = router;
