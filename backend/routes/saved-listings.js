const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');

/**
 * GET /api/saved-listings
 * Get all saved listings for the current user
 */
router.get('/', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { page = 1, limit = 12, category, sort = 'newest' } = req.query;
        const offset = (page - 1) * limit;

        let query = `
            SELECT sl.id as saved_id, sl.created_at as saved_at, sl.notes,
                   l.*, u.full_name as owner_name, u.avatar_url as owner_avatar
            FROM saved_listings sl
            JOIN listings l ON sl.listing_id = l.id
            LEFT JOIN users u ON l.founder_id = u.id
            WHERE sl.user_id = $1 AND l.status IN ('Published', 'Approved')
        `;
        const values = [req.user.id];
        let paramCount = 1;

        if (category) {
            paramCount++;
            query += ` AND l.category = $${paramCount}`;
            values.push(category);
        }

        // Sorting
        switch (sort) {
            case 'oldest':
                query += ` ORDER BY sl.created_at ASC`;
                break;
            case 'price_low':
                query += ` ORDER BY l.asking_price ASC`;
                break;
            case 'price_high':
                query += ` ORDER BY l.asking_price DESC`;
                break;
            default:
                query += ` ORDER BY sl.created_at DESC`;
        }

        query += ` LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
        values.push(parseInt(limit), parseInt(offset));

        const result = await pool.query(query, values);

        // Get total count
        const countResult = await pool.query(`
            SELECT COUNT(*) FROM saved_listings sl
            JOIN listings l ON sl.listing_id = l.id
            WHERE sl.user_id = $1 AND l.status IN ('Published', 'Approved')
        `, [req.user.id]);

        res.json({
            saved_listings: result.rows,
            pagination: {
                total: parseInt(countResult.rows[0].count),
                page: parseInt(page),
                limit: parseInt(limit),
                pages: Math.ceil(countResult.rows[0].count / limit)
            }
        });
    } catch (error) {
        console.error('Get saved listings error:', error);
        res.status(500).json({ error: 'Failed to fetch saved listings' });
    }
});

/**
 * GET /api/saved-listings/check/:listingId
 * Check if a listing is saved by the current user
 */
router.get('/check/:listingId', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { listingId } = req.params;

        const result = await pool.query(
            'SELECT id FROM saved_listings WHERE user_id = $1 AND listing_id = $2',
            [req.user.id, listingId]
        );

        res.json({ is_saved: result.rows.length > 0 });
    } catch (error) {
        console.error('Check saved listing error:', error);
        res.status(500).json({ error: 'Failed to check saved status' });
    }
});

/**
 * POST /api/saved-listings
 * Save a listing
 */
router.post('/', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { listing_id, notes } = req.body;

        if (!listing_id) {
            return res.status(400).json({ error: 'Listing ID is required' });
        }

        // Verify listing exists
        const listingCheck = await pool.query('SELECT id, founder_id FROM listings WHERE id = $1', [listing_id]);
        if (listingCheck.rows.length === 0) {
            return res.status(404).json({ error: 'Listing not found' });
        }

        // Can't save your own listing
        if (listingCheck.rows[0].founder_id === req.user.id) {
            return res.status(400).json({ error: 'Cannot save your own listing' });
        }

        // Check if already saved
        const existingCheck = await pool.query(
            'SELECT id FROM saved_listings WHERE user_id = $1 AND listing_id = $2',
            [req.user.id, listing_id]
        );

        if (existingCheck.rows.length > 0) {
            return res.status(409).json({ error: 'Listing already saved' });
        }

        const result = await pool.query(
            'INSERT INTO saved_listings (user_id, listing_id, notes) VALUES ($1, $2, $3) RETURNING *',
            [req.user.id, listing_id, notes || null]
        );

        // Update saved count on listing
        await pool.query(
            'UPDATE listings SET saves_count = COALESCE(saves_count, 0) + 1 WHERE id = $1',
            [listing_id]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Save listing error:', error);
        res.status(500).json({ error: 'Failed to save listing' });
    }
});

/**
 * PUT /api/saved-listings/:id
 * Update notes for a saved listing
 */
router.put('/:id', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { id } = req.params;
        const { notes } = req.body;

        const result = await pool.query(`
            UPDATE saved_listings 
            SET notes = $1
            WHERE id = $2 AND user_id = $3
            RETURNING *
        `, [notes, id, req.user.id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Saved listing not found' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Update saved listing error:', error);
        res.status(500).json({ error: 'Failed to update saved listing' });
    }
});

/**
 * DELETE /api/saved-listings/:listingId
 * Unsave a listing
 */
router.delete('/:listingId', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { listingId } = req.params;

        const result = await pool.query(
            'DELETE FROM saved_listings WHERE user_id = $1 AND listing_id = $2 RETURNING *',
            [req.user.id, listingId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Saved listing not found' });
        }

        // Update saved count on listing
        await pool.query(
            'UPDATE listings SET saves_count = GREATEST(COALESCE(saves_count, 1) - 1, 0) WHERE id = $1',
            [listingId]
        );

        res.json({ success: true, message: 'Listing removed from saved' });
    } catch (error) {
        console.error('Unsave listing error:', error);
        res.status(500).json({ error: 'Failed to unsave listing' });
    }
});

/**
 * GET /api/saved-listings/count
 * Get count of saved listings
 */
router.get('/count', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        
        const result = await pool.query(
            'SELECT COUNT(*) FROM saved_listings WHERE user_id = $1',
            [req.user.id]
        );

        res.json({ count: parseInt(result.rows[0].count) });
    } catch (error) {
        console.error('Get saved count error:', error);
        res.status(500).json({ error: 'Failed to get saved count' });
    }
});

/**
 * POST /api/saved-listings/toggle
 * Toggle saved status of a listing
 */
router.post('/toggle', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { listing_id } = req.body;

        if (!listing_id) {
            return res.status(400).json({ error: 'Listing ID is required' });
        }

        // Check if already saved
        const existingCheck = await pool.query(
            'SELECT id FROM saved_listings WHERE user_id = $1 AND listing_id = $2',
            [req.user.id, listing_id]
        );

        if (existingCheck.rows.length > 0) {
            // Unsave
            await pool.query(
                'DELETE FROM saved_listings WHERE user_id = $1 AND listing_id = $2',
                [req.user.id, listing_id]
            );
            await pool.query(
                'UPDATE listings SET saves_count = GREATEST(COALESCE(saves_count, 1) - 1, 0) WHERE id = $1',
                [listing_id]
            );
            res.json({ is_saved: false, message: 'Listing unsaved' });
        } else {
            // Save
            await pool.query(
                'INSERT INTO saved_listings (user_id, listing_id) VALUES ($1, $2)',
                [req.user.id, listing_id]
            );
            await pool.query(
                'UPDATE listings SET saves_count = COALESCE(saves_count, 0) + 1 WHERE id = $1',
                [listing_id]
            );
            res.json({ is_saved: true, message: 'Listing saved' });
        }
    } catch (error) {
        console.error('Toggle saved listing error:', error);
        res.status(500).json({ error: 'Failed to toggle saved status' });
    }
});

module.exports = router;
