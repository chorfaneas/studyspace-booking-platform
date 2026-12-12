const { DataTypes } = require('sequelize');
const sequelize = require('../db');

const User = sequelize.define('User', {
    firstName: { type: DataTypes.STRING, allowNull: false },
    lastName: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    mobile: { type: DataTypes.STRING, allowNull: false },
    password: { type: DataTypes.STRING },
    photoUrl: { type: DataTypes.STRING },
    role: { type: DataTypes.ENUM('admin', 'user'), defaultValue: 'user' },
});

module.exports = User;