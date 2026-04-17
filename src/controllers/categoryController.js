const { Category, Item } = require('../models');

exports.getAll = async (req, res) => {
    const categories = await Category.findAll({
        include: [{ model: Item, attributes: ['id', 'name', 'rarity'] }]
    });
    res.json(categories);
};

exports.getById = async (req, res) => {
    const category = await Category.findByPk(req.params.id, {
        include: [{ model: Item }]
    });
    if (!category) return res.status(404).json({ error: "Categoria não encontrada." });
    res.json(category);
};

exports.create = async (req, res) => {
    const { name } = req.body || {};
    if (!name || name.length < 2) {
        return res.status(400).json({ error: "Nome da categoria é obrigatório (mínimo 2 caracteres)." });
    }
    const category = await Category.create({ name });
    res.status(201).json(category);
};

exports.update = async (req, res) => {
    const category = await Category.findByPk(req.params.id);
    if (!category) return res.status(404).json({ error: "Categoria não encontrada." });
    const { name } = req.body || {};
    if (!name || name.length < 2) {
        return res.status(400).json({ error: "Nome da categoria é obrigatório (mínimo 2 caracteres)." });
    }
    await category.update({ name });
    res.json(category);
};

exports.delete = async (req, res) => {
    const category = await Category.findByPk(req.params.id);
    if (!category) return res.status(404).json({ error: "Categoria não encontrada." });
    await category.destroy();
    res.status(204).send();
};
