const express = require('express');
require('dotenv').config();
require('./src/config'); // stops here with a clear message if a required variable is missing
const { sequelize } = require('./src/models');
const app = express();
const PORT = process.env.PORT || 3000;
const cors = require('cors');

app.use(express.json());
app.use(cors());

app.get('/api/status', (req, res) => {
    res.json({ status: 'Server is running' });
});

const spaceRouter = require('./src/routes/spaceRouter');
app.use('/api/spaces', spaceRouter);

const userRouter = require('./src/routes/userRouter');
app.use('/api/users', userRouter);

const reservationRouter = require('./src/routes/reservationRouter');
app.use('/api/reservations', reservationRouter);

const reviewRoutes = require('./src/routes/reviewRouter');
app.use('/api/reviews', reviewRoutes);

const calendarRoutes = require('./src/routes/calendarRouter');
app.use('/api/calendar', calendarRoutes);

sequelize.authenticate()
    .then(() => {
        console.log('✅ Database connection established successfully.');
        app.listen(PORT, () => {
            console.log(`🚀 Server is running on port ${PORT}`);
            console.log(`http://localhost:${PORT}/api/spaces`);
        });
    })
    .catch(err => {
        console.error('❌ Unable to connect to the database:', err);
    });