require('dotenv').config();

// Every secret and connection setting comes from the environment (backend/.env).
// There are deliberately no fallbacks: a missing value stops the server at startup.
const REQUIRED = {
    DATABASE_URL: 'MySQL connection string, e.g. mysql://USER:PASSWORD@localhost:3306/DATABASE',
    JWT_SECRET: 'a long random string used to sign login tokens',
    GOOGLE_CLIENT_ID: 'OAuth client ID from Google Cloud Console > APIs & Services > Credentials',
    GOOGLE_CLIENT_SECRET: 'OAuth client secret of the same Google Cloud OAuth client',
};

const missing = Object.keys(REQUIRED).filter((name) => !process.env[name]);
if (missing.length) {
    const details = missing.map((name) => `  - ${name}: ${REQUIRED[name]}`).join('\n');
    throw new Error(
        `Missing required environment variables:\n${details}\n` +
        'Copy backend/.env.example to backend/.env and fill in these values.'
    );
}

module.exports = {
    DATABASE_URL: process.env.DATABASE_URL,
    JWT_SECRET: process.env.JWT_SECRET,
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
};
