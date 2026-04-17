const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const bcrypt = require('bcryptjs');

const User = sequelize.define('User', {
    username: { type: DataTypes.STRING, unique: true, allowNull: false },
    password: { type: DataTypes.STRING, allowNull: false }
});

const Category = sequelize.define('Category', {
    name: { type: DataTypes.STRING, allowNull: false }
});

const Item = sequelize.define('Item', {
    name: { type: DataTypes.STRING, allowNull: false },
    rarity: { type: DataTypes.ENUM('Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'), defaultValue: 'Common' },
    type: { type: DataTypes.STRING },
    stackable: { type: DataTypes.BOOLEAN, defaultValue: true }
});

Category.hasMany(Item, { foreignKey: 'categoryId' });
Item.belongsTo(Category, { foreignKey: 'categoryId' });

module.exports = { User, Category, Item, sequelize };