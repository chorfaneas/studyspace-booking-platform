const { Reservation, User, Seat, Space } = require('../models');
const { Op } = require('sequelize');

// Helper function to format time in HH:MM format
const formatTime = (dateInput) => {
    if (!dateInput) return "-";
    const d = new Date(dateInput);
    return isNaN(d) ? dateInput.toString().slice(0, 5) : d.toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit' });
};


// Controller function to get the monthly calendar with reservation details and summary
exports.getMonthlyCalendar = async (req, res) => {
    try {

        const month = req.query.month ? parseInt(req.query.month) : new Date().getMonth() + 1; // Default to current month
        const year = req.query.year ? parseInt(req.query.year) : new Date().getFullYear(); // Default to current year

        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0);

        const reservations = await Reservation.findAll({
            where: {
                reservationDate: {
                    [Op.between]: [startDate, endDate]
                }
            },
            include: [
                {
                    model: User,
                    attributes: ['firstName', 'lastName']
                },
                {
                    model: Seat,
                    attributes: ['id', 'seatType'],
                    include: [
                        {
                            model: Space,
                            attributes: ['id', 'name', 'description']
                        }
                    ]
                }
            ],
            order: [['reservationDate', 'ASC'], ['startTime', 'ASC']]
        });

        const totalReservations = reservations.length;
        const attendedReservations = reservations.filter(r => r.hasAttended === true || r.hasAttended === 1 || r.hasAttended === '1').length;


        // calculate occupancy rate-
        let occupancyRate = 0;
        if (totalReservations > 0) {
            occupancyRate = ((attendedReservations / totalReservations) * 100).toFixed(2);
        }

        res.status(200).json({
            period: { month, year },
            summary: {
                totalReservations,
                totalAttendees: attendedReservations,
                occupancyRate: `${occupancyRate}%`,
            },
            calendarData: reservations.map(res => {

                let safeDate = res.reservationDate;
                if (res.reservationDate) {
                    const d = new Date(res.reservationDate);
                    if (!isNaN(d)) safeDate = d.toISOString().split('T')[0]; // Κρατάμε μόνο YYYY-MM-DD
                }


                let timeString = `${res.startTime} - ${res.endTime}`;
                if (res.startTime instanceof Date && !isNaN(res.startTime)) {
                    timeString = `${res.startTime.toLocaleTimeString()} - ${res.endTime.toLocaleTimeString()}`;
                }

                return {
                    date: safeDate,
                    time: timeString,
                    status: res.status,
                    hasAttended: res.hasAttended,
                    user: `${res.User.firstName} ${res.User.lastName}`,
                    space: {
                        code: `SPACE-${res.Seat.Space.id}`,
                        name: res.Seat.Space.name,
                        description: res.Seat.Space.description,
                        seat: res.Seat.seatType
                    }
                };
            })
        });
    } catch (error) {
        console.error('Error fetching monthly calendar:', error);
        res.status(500).json({ message: 'An error occurred while fetching the monthly calendar.' });
    }
};