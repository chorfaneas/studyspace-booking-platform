const sequelize = require('../db');

const User = require('./User');
const Space = require('./Space');
const Seat = require('./Seat');
const Reservation = require('./Reservation');
const Review = require('./Review');

// Associations
User.hasMany(Reservation, { foreignKey: 'userId', onDelete: 'CASCADE' });
Reservation.belongsTo(User, { foreignKey: 'userId' });

Space.hasMany(Seat, { foreignKey: 'spaceId', onDelete: 'CASCADE' });
Seat.belongsTo(Space, { foreignKey: 'spaceId' });

Space.hasMany(Reservation, { foreignKey: 'spaceId', onDelete: 'CASCADE' });
Reservation.belongsTo(Space, { foreignKey: 'spaceId' });

Seat.hasMany(Reservation, { foreignKey: 'seatId', onDelete: 'CASCADE' });
Reservation.belongsTo(Seat, { foreignKey: 'seatId' });

User.hasMany(Review, { foreignKey: 'userId' });
Review.belongsTo(User, { foreignKey: 'userId' });

Reservation.hasOne(Review, { foreignKey: 'reservationId' });
Review.belongsTo(Reservation, { foreignKey: 'reservationId' });

module.exports = {
    sequelize,
    User,
    Space,
    Seat,
    Reservation,
    Review
};  