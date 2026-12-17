require('dotenv').config();

// The JWT signing secret must come from the environment. There is deliberately no fallback:
// a default secret would let anyone forge login tokens.
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    throw new Error(
        'JWT_SECRET is not set. Copy backend/.env.example to backend/.env and set JWT_SECRET to a long random string.'
    );
}

module.exports = { JWT_SECRET };
