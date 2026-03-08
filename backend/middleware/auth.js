const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const isProduction = process.env.NODE_ENV === 'production';
const JWT_SECRET = process.env.JWT_SECRET || (isProduction ? null : 'dev_jwt_secret_change_me');
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || (JWT_SECRET ? `${JWT_SECRET}_refresh` : null);

if (!JWT_SECRET) {
    throw new Error('JWT_SECRET is required in production');
}

if (!JWT_REFRESH_SECRET) {
    throw new Error('JWT_REFRESH_SECRET is required in production');
}

/**
 * Generate access token (short-lived)
 */
const generateAccessToken = (user) => {
    return jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: '30d' }
    );
};

/**
 * Generate refresh token (long-lived)
 */
const generateRefreshToken = (user) => {
    return jwt.sign(
        { id: user.id, type: 'refresh' },
        JWT_REFRESH_SECRET,
        { expiresIn: '7d' }
    );
};

/**
 * Hash a token for secure storage
 */
const hashToken = (token) => {
    return crypto.createHash('sha256').update(token).digest('hex');
};

/**
 * Generate random token for email verification/password reset
 */
const generateRandomToken = () => {
    return crypto.randomBytes(32).toString('hex');
};

/**
 * Authenticate JWT token middleware
 */
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            if (err.name === 'TokenExpiredError') {
                return res.status(401).json({ error: 'Token expired', code: 'TOKEN_EXPIRED' });
            }
            return res.status(403).json({ error: 'Invalid token.' });
        }
        req.user = user;
        next();
    });
};

/**
 * Optional authentication - doesn't fail if no token
 */
const optionalAuth = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        req.user = null;
        return next();
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        req.user = err ? null : user;
        next();
    });
};

/**
 * Require specific role(s)
 */
const requireRole = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ error: 'Authentication required.' });
        }

        // Founder has all admin permissions
        const userRole = req.user.role;
        const effectiveRoles = [userRole];
        
        // Founder/seller also has admin capabilities
        if (userRole === 'founder' || userRole === 'seller') {
            effectiveRoles.push('admin');
        }

        const hasRole = roles.some(role => effectiveRoles.includes(role));
        
        if (!hasRole) {
            return res.status(403).json({ 
                error: 'Access denied. Insufficient permissions.',
                required: roles,
                current: userRole
            });
        }
        next();
    };
};

/**
 * Require ownership of a resource
 */
const requireOwnership = (resourceType) => {
    return async (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ error: 'Authentication required.' });
        }

        const pool = req.app.get('db');
        const resourceId = req.params.id;
        const userId = req.user.id;

        try {
            let query;
            let ownerField = 'user_id';

            switch (resourceType) {
                case 'listing':
                    query = 'SELECT founder_id FROM listings WHERE id = $1';
                    ownerField = 'founder_id';
                    break;
                case 'message':
                    query = 'SELECT sender_id FROM messages WHERE id = $1';
                    ownerField = 'sender_id';
                    break;
                case 'meeting':
                    query = 'SELECT organizer_id FROM meetings WHERE id = $1';
                    ownerField = 'organizer_id';
                    break;
                case 'conversation':
                    // Check if user is a participant
                    query = 'SELECT user_id FROM conversation_participants WHERE conversation_id = $1 AND user_id = $2';
                    const participantResult = await pool.query(query, [resourceId, userId]);
                    if (participantResult.rows.length === 0) {
                        return res.status(403).json({ error: 'Access denied. Not a participant.' });
                    }
                    return next();
                default:
                    query = `SELECT user_id FROM ${resourceType} WHERE id = $1`;
            }

            const result = await pool.query(query, [resourceId]);

            if (result.rows.length === 0) {
                return res.status(404).json({ error: `${resourceType} not found.` });
            }

            const ownerId = result.rows[0][ownerField];

            // Allow if owner or admin/founder
            if (ownerId !== userId && req.user.role !== 'admin' && req.user.role !== 'founder' && req.user.role !== 'seller') {
                return res.status(403).json({ error: 'Access denied. Not the owner.' });
            }

            req.resourceOwnerId = ownerId;
            next();
        } catch (error) {
            console.error('Ownership check error:', error);
            res.status(500).json({ error: 'Failed to verify ownership.' });
        }
    };
};

/**
 * Require email to be verified
 */
const requireEmailVerified = async (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ error: 'Authentication required.' });
    }

    const pool = req.app.get('db');

    try {
        const result = await pool.query(
            'SELECT email_verified FROM users WHERE id = $1',
            [req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found.' });
        }

        if (!result.rows[0].email_verified) {
            return res.status(403).json({ 
                error: 'Email verification required.',
                code: 'EMAIL_NOT_VERIFIED'
            });
        }

        next();
    } catch (error) {
        console.error('Email verification check error:', error);
        res.status(500).json({ error: 'Failed to verify email status.' });
    }
};

/**
 * Log login activity
 */
const logLoginActivity = async (pool, userId, req, status = 'success', failureReason = null) => {
    try {
        const userAgent = req.headers['user-agent'] || '';
        const ip = req.ip || req.connection.remoteAddress || 'unknown';
        
        // Parse user agent for device info
        const isMobile = /mobile/i.test(userAgent);
        const isTablet = /tablet/i.test(userAgent);
        const deviceType = isMobile ? 'mobile' : isTablet ? 'tablet' : 'desktop';
        
        // Extract browser and OS
        let browser = 'Unknown';
        let os = 'Unknown';
        
        if (userAgent.includes('Chrome')) browser = 'Chrome';
        else if (userAgent.includes('Firefox')) browser = 'Firefox';
        else if (userAgent.includes('Safari')) browser = 'Safari';
        else if (userAgent.includes('Edge')) browser = 'Edge';
        
        if (userAgent.includes('Windows')) os = 'Windows';
        else if (userAgent.includes('Mac')) os = 'macOS';
        else if (userAgent.includes('Linux')) os = 'Linux';
        else if (userAgent.includes('Android')) os = 'Android';
        else if (userAgent.includes('iOS')) os = 'iOS';

        await pool.query(
            `INSERT INTO login_activity (user_id, ip_address, user_agent, device_type, browser, os, status, failure_reason)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [userId, ip, userAgent, deviceType, browser, os, status, failureReason]
        );
    } catch (error) {
        console.error('Failed to log login activity:', error);
    }
};

/**
 * Update last active timestamp
 */
const updateLastActive = async (req, res, next) => {
    if (req.user) {
        const pool = req.app.get('db');
        try {
            await pool.query(
                'UPDATE users SET last_active_at = CURRENT_TIMESTAMP WHERE id = $1',
                [req.user.id]
            );
        } catch (error) {
            // Don't fail request if this fails
            console.error('Failed to update last active:', error);
        }
    }
    next();
};

module.exports = {
    JWT_SECRET,
    JWT_REFRESH_SECRET,
    generateAccessToken,
    generateRefreshToken,
    hashToken,
    generateRandomToken,
    authenticateToken,
    optionalAuth,
    requireRole,
    requireOwnership,
    requireEmailVerified,
    logLoginActivity,
    updateLastActive
};
