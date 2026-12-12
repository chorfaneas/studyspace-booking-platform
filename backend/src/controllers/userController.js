require('dotenv').config();
const { User } = require('../models');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');

const googleClient = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    'http://localhost:3000/api/users/google/callback'
);

exports.registerUser = async (req, res) => {
    try {
        const { firstName, lastName, email, mobile, password, role } = req.body;

        const exsistingUser = await User.findOne({ where: { email } });
        if (exsistingUser) {
            return res.status(400).json({ error: 'User with this email already exists' });
        }

        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        const newUser = await User.create({
            firstName,
            lastName,
            email,
            mobile,
            password: hashedPassword,
            role: role || 'user'
        });
        res.status(201).json({
            message: 'User registered successfully',
            user: newUser
        });
    } catch (error) {
        console.error('Error registering user:', error);
        res.status(500).json({ error: 'An error occurred while registering the user' });
    }
};

exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // [ΝΕΑ ΠΡΟΣΘΗΚΗ - ΔΙΟΡΘΩΣΗ]: Προσθέσαμε το process.env.JWT_SECRET για ασφάλεια
        const token = jwt.sign(
            { userId: user.id, role: user.role },
            process.env.JWT_SECRET || 'my_secret_key',
            { expiresIn: '24h' }
        );
        res.status(200).json({
            message: "Επιτυχής σύνδεση!",
            token: token,
            user: { id: user.id, email: user.email, role: user.role }
        });
    } catch (error) {
        console.error('Error logging in user:', error);
        res.status(500).json({ error: 'An error occurred while logging in the user' });
    }
};

exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.findAll({ attributes: { exclude: ['password'] } });
        res.status(200).json({ users });
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ error: 'An error occurred while fetching the users' });
    }
};

// =========================================================================
// [ΝΕΑ ΠΡΟΣΘΗΚΗ - GOOGLE LOGIN]: 
// Αυτή η συνάρτηση φτιάχτηκε ειδικά για να δέχεται το Token από τη βιβλιοθήκη 
// @react-oauth/google του Frontend, χωρίς να κάνει ανακατευθύνσεις (Redirects).
// =========================================================================
exports.googleLogin = async (req, res) => {
    try {
        const { token } = req.body;

        // 1. Επαλήθευση του token με την Google
        const ticket = await googleClient.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();

        // 2. Ψάχνουμε αν υπάρχει ήδη ο χρήστης στη βάση μας με αυτό το email
        let user = await User.findOne({ where: { email: payload.email } });

        // 3. Αν δεν υπάρχει, τον δημιουργούμε αυτόματα!
        if (!user) {
            const randomPassword = Math.random().toString(36).slice(-8);
            const hashedPassword = await bcrypt.hash(randomPassword, 10);

            user = await User.create({
                firstName: payload.given_name,
                lastName: payload.family_name || 'GoogleUser',
                email: payload.email,
                password: hashedPassword,
                mobile: 'N/A',
                role: 'user'
            });
        }

        // 4. Δημιουργούμε το δικό μας JWT Token για να μπορεί να χρησιμοποιήσει την εφαρμογή
        const jwtToken = jwt.sign(
            { userId: user.id, role: user.role },
            process.env.JWT_SECRET || 'my_secret_key',
            { expiresIn: '24h' }
        );

        res.status(200).json({
            message: "Επιτυχής σύνδεση με Google",
            token: jwtToken,
            user: { id: user.id, email: user.email, role: user.role }
        });
    } catch (error) {
        console.error("Σφάλμα στο React Google Login:", error);
        res.status(401).json({ error: "Η αυθεντικοποίηση Google απέτυχε." });
    }
};
// =========================================================================

// (Κρατάμε τον παλιό κώδικα της ομάδας σου ανέπαφο)
exports.googleAuthInit = (req, res) => {
    const Url = googleClient.generateAuthUrl({
        access_type: 'offline',
        scope: ['profile', 'email']
    });
    res.redirect(Url);
}

exports.googleAuthCallback = async (req, res) => {
    const code = req.query.code;
    try {
        const { tokens } = await googleClient.getToken(code);
        googleClient.setCredentials(tokens);

        const ticket = await googleClient.verifyIdToken({
            idToken: tokens.id_token,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        const payload = ticket.getPayload();
        const email = payload.email;
        const firstName = payload.given_name;
        const lastName = payload.family_name;

        let user = await User.findOne({ where: { email } });
        if (!user) {
            const randomPassword = Math.random().toString(36).slice(-8);
            const hashedPassword = await bcrypt.hash(randomPassword, 10);

            user = await User.create({
                firstName,
                lastName,
                email,
                mobile: 'N/A',
                password: hashedPassword,
                role: 'user'
            });
        }

        const token = jwt.sign(
            { userId: user.id, role: user.role },
            process.env.JWT_SECRET || 'my_secret_key'
        );
        res.status(200).json({
            message: "Successful Google authentication!",
            token: token,
            user: { id: user.id, email: user.email, role: user.role }
        });
    } catch (error) {
        console.error('Error during Google authentication:', error);
        res.status(500).json({ error: 'An error occurred during Google authentication' });
    }
};

exports.updateUserRole = async (req, res) => {
    try {
        const { role } = req.body;

        if (!['user', 'admin'].includes(role)) {
            return res.status(400).json({ error: 'Invalid role specified' });
        }

        const user = await User.findByPk(req.params.id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        user.role = role;
        await user.save();
        res.status(200).json({
            message: 'User role updated successfully',
            user: { id: user.id, email: user.email, role: user.role }
        });
    } catch (error) {
        console.error('Error updating user role:', error);
        res.status(500).json({ error: 'An error occurred while updating the user role' });
    }
};