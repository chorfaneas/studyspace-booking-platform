const express = require('express');
const router = express.Router();
const calendarController = require('../controllers/calendarController');

// Route to get monthly calendar data
router.get('/', calendarController.getMonthlyCalendar);

module.exports = router;