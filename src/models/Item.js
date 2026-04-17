const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Item = sequelize.define('Item', {
    name: { type: DataTypes.STRING, allowNull: false },
    rarity: { type: DataTypes.ENUM('Common', 'Uncommon', 'Rare', 'Epic', 'Legendary') },
    type: { type: DataTypes.STRING },
    stackable: { type: DataTypes.BOOLEAN, defaultValue: true }
});

module.exports = Item;