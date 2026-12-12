const { DataTypes } = require('sequelize');
const sequelize = require('../db');

const Reservation = sequelize.define('Reservation', {
    code: { type: DataTypes.STRING, allowNull: false, unique: true },
    reservationDate: { type: DataTypes.DATEONLY, allowNull: false },
    startTime: { type: DataTypes.TIME, allowNull: false },
    endTime: { type: DataTypes.TIME, allowNull: false },
    status: { type: DataTypes.ENUM('active', 'cancelled'), defaultValue: 'active' },
    hasAttended: { type: DataTypes.BOOLEAN, defaultValue: false },
    guests: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 }
});

module.exports = Reservation;