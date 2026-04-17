const { Item, Category } = require('../models');
const { Op } = require('sequelize');

exports.getAll = async (req, res) => {
    const { page = 1, limit = 10, rarity, name, sort = 'name', order = 'ASC' } = req.query;
    const offset = (page - 1) * limit;

    // Monta filtros dinamicamente
    const where = {};
    if (rarity) where.rarity = rarity;
    if (name) where.name = { [Op.like]: `%${name}%` };

    const items = await Item.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [[sort, order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC']],
        include: [{ model: Category, attributes: ['id', 'name'] }]
    });

    res.json({
        total: items.count,
        page: parseInt(page),
        totalPages: Math.ceil(items.count / parseInt(limit)),
        data: items.rows
    });
};

exports.getById = async (req, res) => {
    const item = await Item.findByPk(req.params.id, {
        include: [{ model: Category, attributes: ['id', 'name'] }]
    });
    if (!item) return res.status(404).json({ error: "Item não encontrado." });
    res.json(item);
};

exports.create = async (req, res) => {
    const item = await Item.create(req.body);
    res.status(201).json(item);
};

exports.update = async (req, res) => {
    const item = await Item.findByPk(req.params.id);
    if (!item) return res.status(404).json({ error: "Item não encontrado." });
    await item.update(req.body);
    res.json(item);
};

exports.delete = async (req, res) => {
    const item = await Item.findByPk(req.params.id);
    if (!item) return res.status(404).json({ error: "Item não encontrado." });
    await item.destroy();
    res.status(204).send();
};