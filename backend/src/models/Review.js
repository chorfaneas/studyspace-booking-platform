const { DataTypes } = require('sequelize');
const sequelize = require('../db');

const Review = sequelize.define('Review', {
    spaceRating: { type: DataTypes.INTEGER, allowNull: false },
    staffRating: { type: DataTypes.INTEGER, allowNull: false },
    comments: { type: DataTypes.TEXT }
});

module.exports = Review;