const express = require('express');
const router = express.Router();
const reservationController = require('../controllers/reservationController');
const { verifyToken } = require('../middleware/authMiddleware');

// --get all reservations
router.get('/', reservationController.getAllReservations);

// --get user's reservations
router.get('/user', verifyToken, reservationController.getUserReservations);

// --get search reservation by email 
router.get('/search', reservationController.searchReservation);

// --post create reservation
router.post('/', verifyToken, reservationController.createReservation);

// --patch cancel reservation
router.patch('/:id/cancel', verifyToken, reservationController.cancelReservation);

// --put update reservation details
router.put('/:id', verifyToken, reservationController.updateReservation);

// --patch update reservation (check-in)
router.patch('/:code/checkin', reservationController.checkIn);

// --get reservation QR code
router.get('/:code/qr', reservationController.getReservationsQR);

module.exports = router;