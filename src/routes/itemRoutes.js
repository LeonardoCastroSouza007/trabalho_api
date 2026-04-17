const express = require('express');
const router = express.Router();
const itemController = require('../controllers/itemController');
const { validateItem } = require('../middleware/validator');
const auth = require('../middleware/authMiddleware');

router.get('/', itemController.getAll);
router.get('/:id', itemController.getById);
router.post('/', auth, validateItem, itemController.create);
router.put('/:id', auth, validateItem, itemController.update);
router.delete('/:id', auth, itemController.delete);

module.exports = router;