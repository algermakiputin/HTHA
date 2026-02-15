const express = require('express');
const router = express.Router();
const validate = require('../middleware/validate');
const propertyController = require('../controllers/propertyControllers');
const { postSchema, getSchema } = require('../validations/propertySchema');

// GET all properties / search
router.get('/', validate(getSchema, 'query'), propertyController.searchProperties);

// POST new property
router.post('/', validate(postSchema, 'body'), propertyController.addProperty);

// DELETE all properties
router.delete('/', propertyController.deleteAll);

// DELETE single property
router.delete('/:id', propertyController.deleteProperty);

module.exports = router;