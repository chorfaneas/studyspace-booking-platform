const { DataTypes } = require('sequelize');
const sequelize = require('../db');

const Space = sequelize.define('Space', {
    name: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT },
    photoUrl: { type: DataTypes.STRING },
    locationType: { type: DataTypes.ENUM('indoor', 'outdoor'), allowNull: false },
    noiseLevel: { type: DataTypes.ENUM('quiet', 'moderate', 'loud'), allowNull: false },
    isAvailable: { type: DataTypes.BOOLEAN, defaultValue: true },
    capacity: {
        type: DataTypes.INTEGER,
        defaultValue: 1
    },
});

module.exports = Space;