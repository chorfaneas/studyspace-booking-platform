const { Reservation, User, Seat, Space } = require('../models');
const { Op } = require('sequelize');
const QRCode = require('qrcode');


exports.createReservation = async (req, res) => {
    try {
        const { seatId, spaceId, reservationDate, startTime, endTime, guests } = req.body;
        const userId = req.user?.userId;

        const seat = await Seat.findByPk(seatId);
        if (!seat) {
            return res.status(404).json({ error: "Η θέση δεν βρέθηκε στο σύστημα." });
        }

        const overlappingReservations = await Reservation.findOne({
            where: {
                seatId: seatId,
                reservationDate: reservationDate,
                status: 'active',
                [Op.and]: [
                    { startTime: { [Op.lt]: endTime } },
                    { endTime: { [Op.gt]: startTime } }
                ]
            }
        });

        if (overlappingReservations) {
            return res.status(400).json({ error: 'Η θέση είναι ήδη κρατημένη για τις επιλεγμένες ώρες.' });
        }

        const uniqueCode = 'RES-' + Math.random().toString(36).substr(2, 9).toUpperCase();

        const newReservation = await Reservation.create({
            code: uniqueCode,
            userId: userId,
            seatId: seatId,
            spaceId: spaceId || seat.spaceId,
            reservationDate: reservationDate,
            startTime: startTime,
            endTime: endTime,
            guests: Number(guests) || 1,
            status: 'active',
            hasAttended: false
        });

        res.status(201).json({
            message: 'Η κράτηση δημιουργήθηκε επιτυχώς!',
            reservation: newReservation
        });

    } catch (error) {
        console.error('Error creating reservation:', error);
        res.status(500).json({ error: 'Σφάλμα διακομιστή κατά την κράτηση.' });
    }
};


exports.getAllReservations = async (req, res) => {
    try {
        const reservations = await Reservation.findAll({
            include: [
                { model: User, attributes: ['firstName', 'lastName', 'email'] },
                { model: Seat, include: [{ model: Space }] },
            ]
        });
        res.status(200).json({
            message: 'Reservations retrieved successfully',
            reservations: reservations
        });
    } catch (error) {
        console.error('Error retrieving reservations:', error);
        res.status(500).json({ error: 'An error occurred while retrieving the reservations' });
    }
};


exports.cancelReservation = async (req, res) => {
    try {
        const reservationId = req.params.id;
        const reservation = await Reservation.findByPk(reservationId);

        if (!reservation) {
            return res.status(404).json({ error: 'Reservation not found' });
        }

        // Authorization: only owner or admin can cancel
        if (reservation.userId !== req.user.userId && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Forbidden' });
        }

        if (reservation.status === 'cancelled') {
            return res.status(400).json({ error: 'Reservation is already cancelled' });
        }

        // FIX: was 'canceled' (missing second 'l'), now matches the ENUM
        reservation.status = 'cancelled';
        await reservation.save();

        res.status(200).json({
            message: 'Reservation cancelled successfully',
            reservation: reservation
        });
    } catch (error) {
        console.error('Error canceling reservation:', error);
        res.status(500).json({ error: 'An error occurred while canceling the reservation' });
    }
};


exports.checkIn = async (req, res) => {
    try {
        const { code } = req.params;
        const reservation = await Reservation.findOne({ where: { code } });

        if (!reservation) {
            return res.status(404).json({ error: 'Reservation not found' });
        }

        if (reservation.status !== 'active') {
            return res.status(400).json({ error: 'Invalid reservation status for check-in' });
        }

        // FIX: was reservation.hasattended (lowercase) — Sequelize uses camelCase
        if (reservation.hasAttended) {
            return res.status(400).json({ error: 'User has already checked in' });
        }

        await Reservation.update(
            { hasAttended: true },
            { where: { code: code } }
        );

        const updatedReservation = await Reservation.findOne({ where: { code } });

        res.status(200).json({
            message: 'Check-in successful',
            reservation: updatedReservation
        });
    } catch (error) {
        console.error('Error during check-in:', error);
        res.status(500).json({ error: 'An error occurred during check-in' });
    }
};


exports.getReservationsQR = async (req, res) => {
    try {
        const { code } = req.params;

        const reservation = await Reservation.findOne({
            where: { code },
            include: [{ model: User, attributes: ['firstName', 'lastName'] }]
        });

        if (!reservation) {
            return res.status(404).json({ error: 'Reservation not found' });
        }

        // FIX: was single quotes — template literal didn't interpolate
        const checkInUrl = `${process.env.BASE_URL || 'http://localhost:3000'}/api/reservations/${code}/checkin`;
        const qrCodeImage = await QRCode.toDataURL(checkInUrl);

        const htmlResponse = `
      <div style="text-align: center; font-family: Arial, sans-serif; margin-top: 50px;">
        <h2 style="color: #333;">Το Εισιτήριό σας</h2>
        <p style="font-size: 18px; color: #666;">
          Κράτηση στο όνομα: <strong>${reservation.User.firstName} ${reservation.User.lastName}</strong>
        </p>
        <p>Κωδικός: <strong>${code}</strong></p>
        <div style="margin: 30px auto;">
          <img src="${qrCodeImage}" alt="QR Code" style="width: 250px; height: 250px; border: 3px solid #007bff; border-radius: 15px; padding: 10px;" />
        </div>
        <p style="color: #888; font-size: 14px;">Επιδείξτε αυτό το QR Code για την καταγραφή της εισόδου σας.</p>
      </div>
    `;
        res.status(200).send(htmlResponse);
    } catch (error) {
        console.error('Error generating QR code:', error);
        res.status(500).json({ error: 'An error occurred while generating the QR code' });
    }
};


exports.searchReservation = async (req, res) => {
    try {
        const { email, mobile } = req.query;

        if (!email && !mobile) {
            return res.status(400).json({ error: 'Please provide either email or mobile' });
        }

        const userWhere = {};
        if (email) userWhere.email = email;
        if (mobile) userWhere.mobile = mobile;

        const user = await User.findOne({ where: userWhere });
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const reservation = await Reservation.findOne({
            where: {
                userId: user.id,
                status: 'active',
                reservationDate: { [Op.gte]: today }
            },
            order: [['reservationDate', 'ASC'], ['startTime', 'ASC']],
            include: [{ model: Seat, include: [{ model: Space }] }]
        });

        if (!reservation) {
            return res.status(404).json({ error: 'No active reservations found for this user' });
        }

        res.status(200).json({
            message: 'Reservation found successfully',
            reservationDetails: {
                code: reservation.code,
                reservationDate: reservation.reservationDate,
                time: `${reservation.startTime} - ${reservation.endTime}`,
                spaceName: reservation.Seat.Space.name,
                description: reservation.Seat.Space.description,
            }
        });
    } catch (error) {
        console.error('Error searching for reservation:', error);
        res.status(500).json({ error: 'An error occurred while searching for the reservation' });
    }
};


exports.getUserReservations = async (req, res) => {
    try {
        const userId = req.user?.userId;
        const reservations = await Reservation.findAll({
            where: { userId: userId },
            include: [{ model: Seat, include: [{ model: Space }] }],
            order: [['reservationDate', 'DESC']]
        });
        res.status(200).json(reservations);
    } catch (error) {
        console.error('Database Error:', error);
        res.status(500).json({ error: error.message });
    }
};


exports.updateReservation = async (req, res) => {
    try {
        const { id } = req.params;
        const { seatId, reservationDate, startTime, endTime, guests } = req.body;

        const reservation = await Reservation.findByPk(id);
        if (!reservation) {
            return res.status(404).json({ error: 'Reservation not found' });
        }

        // Authorization check
        if (reservation.userId !== req.user.userId && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Forbidden' });
        }

        await reservation.update({ seatId, reservationDate, startTime, endTime, guests });

        res.status(200).json({ message: 'Reservation updated successfully', reservation });
    } catch (error) {
        console.error('Error updating reservation:', error);
        res.status(500).json({ error: 'An error occurred while updating the reservation' });
    }
};