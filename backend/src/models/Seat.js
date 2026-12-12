const { DataTypes } = require('sequelize');
const sequelize = require('../db');

const Seat = sequelize.define('Seat', {
    capacity: { type: DataTypes.INTEGER, allowNull: false },
    seatType: { type: DataTypes.STRING, allowNull: false },
    hasPowerOutlet: { type: DataTypes.BOOLEAN, defaultValue: false }
});

module.exports = Seat;