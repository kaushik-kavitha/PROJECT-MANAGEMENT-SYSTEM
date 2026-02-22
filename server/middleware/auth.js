const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Authentication middleware
 * 
 * We verify the JWT to get the user ID, but we always re-fetch the user
 * from the database to ensure we have their latest role and status. 
 * This keeps the system secure against stale tokens or forged roles.
 */
const auth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Access denied. No token provided.' });
        }

        const token = authHeader.split(' ')[1];

        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (err) {
            if (err.name === 'TokenExpiredError') {
                return res.status(401).json({ error: 'Token expired. Please log in again.' });
            }
            return res.status(401).json({ error: 'Invalid token. Authentication failed.' });
        }

        // Check the database for the user to confirm their current role and status
        const user = await User.findById(decoded.id).select('_id email name role');
        if (!user) {
            // User was deleted after token was issued
            return res.status(401).json({ error: 'Authentication failed. User no longer exists.' });
        }

        // Store the database-verified user info on the request object
        req.user = {
            id: user._id.toString(),
            email: user.email,
            name: user.name,
            role: user.role, // sourced from DB, not JWT
        };

        next();
    } catch (error) {
        console.error('Auth Middleware Error:', error);
        return res.status(500).json({ error: 'Authentication failed.' });
    }
};

module.exports = auth;
