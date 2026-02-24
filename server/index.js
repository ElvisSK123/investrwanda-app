const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const path = require('path');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Load environment variables FIRST before any modules that need them
dotenv.config();

const pool = require('./database');
const listingsRoutes = require('./routes/listings');
const uploadRoutes = require('./routes/upload');
const adminRoutes = require('./routes/admin');
const analyticsRoutes = require('./routes/analytics');
const notificationsRoutes = require('./routes/notifications');
const messagesRoutes = require('./routes/messages');

// New enhanced routes
const authRoutes = require('./routes/auth');
const meetingsRoutes = require('./routes/meetings');
const conversationsRoutes = require('./routes/conversations');
const savedListingsRoutes = require('./routes/saved-listings');
const investorRoutes = require('./routes/investor');
const settingsRoutes = require('./routes/settings');

// WebSocket
const { initializeWebSocket } = require('./websocket');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || '2d5fbee645d959d884d7df4420f973df5f943646932ed4b7f71ad16f3ed6dd63e1da44075661a56b9e355d40966659ad0e0a0b8870d5c536bac98eb035483053';
const API_PREFIX = '/api';

// Initialize WebSocket
const io = initializeWebSocket(server, pool);

// Middleware
const allowedOrigins = [
    'http://localhost:20003',
    'http://localhost:30020',
    'https://investrwanda-app-eight.vercel.app'
];

if (process.env.ALLOWED_ORIGINS) {
    allowedOrigins.push(...process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim()));
}

app.use(cors({
    origin: function (origin, callback) {
        // allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);
        if (allowedOrigins.indexOf(origin) === -1) {
            const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
            return callback(new Error(msg), false);
        }
        return callback(null, true);
    },
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (uploaded images and documents)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Make pool and io available to routes
app.set('db', pool);
app.set('io', io);

// ==================== AUTH HELPERS ====================
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    if (!JWT_SECRET) {
        return res.status(500).json({ error: 'JWT secret not configured.' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Invalid or expired token.' });
        }
        req.user = user;
        next();
    });
};

const requireRole = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ error: 'Access denied. Insufficient permissions.' });
        }
        next();
    };
};

// Auth helpers moved to top

// ==================== API ROUTES ====================

app.get('/', (req, res) => {
    res.json({
        message: 'InvestRwanda Backend API is running',
        version: '1.0.0',
        endpoints: {
            listings: `${API_PREFIX}/listings`,
            upload: `${API_PREFIX}/upload`,
            health: `${API_PREFIX}/health`
        }
    });
});

// Health check
app.get(`${API_PREFIX}/health`, async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()');
        res.json({
            status: 'ok',
            database: 'connected',
            time: result.rows[0].now
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            status: 'error',
            database: 'disconnected',
            message: 'Database connection failed'
        });
    }
});

// Mount API routes
app.use(`${API_PREFIX}/listings`, listingsRoutes);
app.use(`${API_PREFIX}/upload`, uploadRoutes);
app.use(`${API_PREFIX}/admin`, adminRoutes);
app.use(`${API_PREFIX}/admin-auth`, require('./routes/admin_auth'));
app.use(`${API_PREFIX}/analytics`, authenticateToken, analyticsRoutes);
app.use(`${API_PREFIX}/notifications`, authenticateToken, notificationsRoutes);
app.use(`${API_PREFIX}/messages`, authenticateToken, messagesRoutes);

// New enhanced routes
app.use(`${API_PREFIX}/auth`, authRoutes);
app.use(`${API_PREFIX}/meetings`, meetingsRoutes);
app.use(`${API_PREFIX}/conversations`, conversationsRoutes);
app.use(`${API_PREFIX}/saved-listings`, savedListingsRoutes);
app.use(`${API_PREFIX}/investor`, investorRoutes);
app.use(`${API_PREFIX}/settings`, settingsRoutes);
app.use(`${API_PREFIX}/account`, settingsRoutes); // Alias for login-activity

// ==================== AUTH ROUTES ====================
// NOTE: /api/auth/register, /api/auth/login, /api/auth/me are handled by routes/auth.js (mounted above)

// ==================== INVESTMENTS ROUTES ====================
app.get(`${API_PREFIX}/investments`, authenticateToken, async (req, res) => {
    try {
        const { investor_id, seller_id, sort, limit } = req.query;

        let query = 'SELECT * FROM investments WHERE 1=1';
        const params = [];
        let paramCount = 0;

        if (investor_id) {
            paramCount++;
            query += ` AND investor_id = $${paramCount}`;
            params.push(investor_id);
        }

        if (seller_id) {
            paramCount++;
            query += ` AND seller_id = $${paramCount}`;
            params.push(seller_id);
        }

        const sortField = sort?.startsWith('-') ? sort.substring(1) : sort || 'created_at';
        const sortOrder = sort?.startsWith('-') ? 'DESC' : 'ASC';
        query += ` ORDER BY ${sortField} ${sortOrder}`;

        if (limit) {
            paramCount++;
            query += ` LIMIT $${paramCount}`;
            params.push(parseInt(limit, 10));
        }

        const result = await pool.query(query, params);

        const investments = result.rows.map(investment => ({
            ...investment,
            created_date: investment.created_at
        }));

        res.json(investments);
    } catch (error) {
        console.error('Get investments error:', error);
        res.status(500).json({ error: 'Failed to fetch investments' });
    }
});

app.post(`${API_PREFIX}/investments`, authenticateToken, async (req, res) => {
    try {
        const { listing_id, amount, payment_method } = req.body;

        const listingResult = await pool.query('SELECT founder_id FROM listings WHERE id = $1', [listing_id]);
        if (listingResult.rows.length === 0) {
            return res.status(404).json({ error: 'Listing not found' });
        }

        const seller_id = listingResult.rows[0].founder_id;

        const result = await pool.query(
            `INSERT INTO investments (listing_id, investor_id, seller_id, amount, payment_method, status)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [listing_id, req.user.id, seller_id, amount, payment_method, 'initiated']
        );

        const investment = {
            ...result.rows[0],
            created_date: result.rows[0].created_at
        };

        res.status(201).json(investment);
    } catch (error) {
        console.error('Create investment error:', error);
        res.status(500).json({ error: 'Failed to create investment' });
    }
});

// ==================== INQUIRIES ROUTES ====================
app.get(`${API_PREFIX}/inquiries`, authenticateToken, async (req, res) => {
    try {
        const { seller_id, investor_id, sort, limit } = req.query;

        let query = 'SELECT * FROM inquiries WHERE 1=1';
        const params = [];
        let paramCount = 0;

        if (seller_id) {
            paramCount++;
            query += ` AND seller_id = $${paramCount}`;
            params.push(seller_id);
        }

        if (investor_id) {
            paramCount++;
            query += ` AND investor_id = $${paramCount}`;
            params.push(investor_id);
        }

        const sortField = sort?.startsWith('-') ? sort.substring(1) : sort || 'created_at';
        const sortOrder = sort?.startsWith('-') ? 'DESC' : 'ASC';
        query += ` ORDER BY ${sortField} ${sortOrder}`;

        if (limit) {
            paramCount++;
            query += ` LIMIT $${paramCount}`;
            params.push(parseInt(limit, 10));
        }

        const result = await pool.query(query, params);

        const inquiries = result.rows.map(inquiry => ({
            ...inquiry,
            created_date: inquiry.created_at
        }));

        res.json(inquiries);
    } catch (error) {
        console.error('Get inquiries error:', error);
        res.status(500).json({ error: 'Failed to fetch inquiries' });
    }
});

app.post(`${API_PREFIX}/inquiries`, authenticateToken, async (req, res) => {
    try {
        const { listing_id, subject, message } = req.body;

        const listingResult = await pool.query('SELECT founder_id FROM listings WHERE id = $1', [listing_id]);
        if (listingResult.rows.length === 0) {
            return res.status(404).json({ error: 'Listing not found' });
        }

        const seller_id = listingResult.rows[0].founder_id;

        await pool.query('UPDATE listings SET inquiries_count = COALESCE(inquiries_count, 0) + 1 WHERE id = $1', [listing_id]);

        const result = await pool.query(
            `INSERT INTO inquiries (listing_id, investor_id, seller_id, subject, message, status)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [listing_id, req.user.id, seller_id, subject, message, 'new']
        );

        const inquiry = {
            ...result.rows[0],
            created_date: result.rows[0].created_at
        };

        res.status(201).json(inquiry);
    } catch (error) {
        console.error('Create inquiry error:', error);
        res.status(500).json({ error: 'Failed to create inquiry' });
    }
});

// ==================== FAVORITES ROUTES ====================
app.get(`${API_PREFIX}/favorites`, authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT f.*, l.* FROM favorites f 
       JOIN listings l ON f.listing_id = l.id 
       WHERE f.user_id = $1 ORDER BY f.created_at DESC`,
            [req.user.id]
        );

        const favorites = result.rows.map(row => ({
            id: row.id,
            listing: {
                ...row,
                created_date: row.created_at
            }
        }));

        res.json(favorites);
    } catch (error) {
        console.error('Get favorites error:', error);
        res.status(500).json({ error: 'Failed to fetch favorites' });
    }
});

app.post(`${API_PREFIX}/favorites`, authenticateToken, async (req, res) => {
    try {
        const { listing_id } = req.body;

        const result = await pool.query(
            'INSERT INTO favorites (user_id, listing_id) VALUES ($1, $2) RETURNING *',
            [req.user.id, listing_id]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({ error: 'Already in favorites' });
        }
        console.error('Add favorite error:', error);
        res.status(500).json({ error: 'Failed to add favorite' });
    }
});

app.delete(`${API_PREFIX}/favorites/:id`, authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;

        await pool.query('DELETE FROM favorites WHERE id = $1 AND user_id = $2', [id, req.user.id]);
        res.json({ message: 'Favorite removed successfully' });
    } catch (error) {
        console.error('Remove favorite error:', error);
        res.status(500).json({ error: 'Failed to remove favorite' });
    }
});

// ==================== KYC ROUTES ====================
app.get(`${API_PREFIX}/kyc-verifications`, authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM kyc_verifications WHERE user_id = $1',
            [req.user.id]
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Get KYC error:', error);
        res.status(500).json({ error: 'Failed to fetch KYC verifications' });
    }
});

app.post(`${API_PREFIX}/kyc-verifications`, authenticateToken, async (req, res) => {
    try {
        const kycData = req.body;

        const result = await pool.query(
            `INSERT INTO kyc_verifications (user_id, verification_type, status, full_legal_name, nationality, country_of_residence)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [req.user.id, kycData.verification_type, 'not_started', kycData.full_legal_name, kycData.nationality, kycData.country_of_residence]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Create KYC error:', error);
        res.status(500).json({ error: 'Failed to create KYC verification' });
    }
});

// ==================== PORTFOLIOS, ANALYTICS, GOALS ====================
const createSimpleCRUD = (tableName, endpoint) => {
    app.get(`${API_PREFIX}/${endpoint}`, authenticateToken, async (req, res) => {
        try {
            const result = await pool.query(
                `SELECT * FROM ${tableName} WHERE user_id = $1 OR investor_id = $1`,
                [req.user.id]
            );
            res.json(result.rows);
        } catch (error) {
            console.error(`Get ${endpoint} error:`, error);
            res.status(500).json({ error: `Failed to fetch ${endpoint}` });
        }
    });

    app.post(`${API_PREFIX}/${endpoint}`, authenticateToken, async (req, res) => {
        try {
            res.status(201).json({ message: 'Created successfully' });
        } catch (error) {
            console.error(`Create ${endpoint} error:`, error);
            res.status(500).json({ error: `Failed to create ${endpoint}` });
        }
    });
};

createSimpleCRUD('portfolios', 'portfolios');
createSimpleCRUD('analytics', 'analytics');
createSimpleCRUD('goals', 'goals');

// ==================== DOCUMENTS ROUTES ====================
app.get(`${API_PREFIX}/documents`, authenticateToken, async (req, res) => {
    try {
        const { listing_id, investment_id } = req.query;
        let query = 'SELECT * FROM documents WHERE 1=1';
        const params = [];
        let paramCount = 0;

        if (listing_id) {
            paramCount++;
            query += ` AND listing_id = $${paramCount}`;
            params.push(listing_id);
        }

        if (investment_id) {
            paramCount++;
            query += ` AND investment_id = $${paramCount}`;
            params.push(investment_id);
        }

        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        console.error('Get documents error:', error);
        res.status(500).json({ error: 'Failed to fetch documents' });
    }
});

app.post(`${API_PREFIX}/documents`, authenticateToken, async (req, res) => {
    try {
        const { listing_id, investment_id, document_type, document_url, metadata } = req.body;

        if (!document_type || !document_url) {
            return res.status(400).json({ error: 'Document type and URL are required' });
        }

        const result = await pool.query(
            `INSERT INTO documents (listing_id, investment_id, document_type, document_url, metadata)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
            [listing_id, investment_id, document_type, document_url, metadata]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Create document error:', error);
        res.status(500).json({ error: 'Failed to save document' });
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        message: 'Something went wrong!',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`API available at http://localhost:${PORT}`);
    console.log(`WebSocket server ready`);
});

module.exports = { app, server, io };
