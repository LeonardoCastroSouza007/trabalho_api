const Joi = require('joi');

const itemSchema = Joi.object({
    name: Joi.string().min(3).max(30).required(),
    rarity: Joi.string().valid('Common', 'Uncommon', 'Rare', 'Epic', 'Legendary').required(),
    type: Joi.string().required(),
    stackable: Joi.boolean().required(),
    categoryId: Joi.number().integer().required()
});

exports.validateItem = (req, res, next) => {
    const { error } = itemSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });
    next();
};