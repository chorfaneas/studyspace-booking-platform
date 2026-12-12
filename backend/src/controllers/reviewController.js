const { Review, Reservation, User } = require('../models');


// Create a review for a reservation
exports.createReview = async (req, res) => {
    try {
        const { userId, reservationId, spaceRating, staffRating, comments } = req.body;

        // Check if the reservation exists and belongs to the user
        const reservation = await Reservation.findByPk(reservationId);
        if (!reservation) {
            return res.status(404).json({ error: 'Reservation not found' });
        }

        if (!reservation.hasAttended) {
            return res.status(400).json({ error: 'Cannot review a reservation that has not been attended' });
        }

        const existingReview = await Review.findOne({ where: { reservationId } });
        if (existingReview) {
            return res.status(400).json({ error: 'A review for this reservation already exists' });
        }

        // Create the review
        const review = await Review.create({
            userId,
            reservationId,
            spaceRating,
            staffRating,
            comments
        });

        res.status(201).json({ message: 'Review created successfully', review });
    } catch (error) {
        console.error('Error creating review:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};


// Get all reviews with user and reservation details
exports.getAllReviews = async (req, res) => {
    try {
        const reviews = await Review.findAll({
            include: [
                {
                    model: User, attributes: ['firstName', 'lastName'],
                    model: Reservation, attributes: ['reservationDate']
                }
            ]
        });

        res.status(200).json({ message: 'Reviews retrieved successfully', reviews });
    } catch (error) {
        console.error('Error fetching reviews:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};