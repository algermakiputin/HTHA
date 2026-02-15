const Joi = require('joi');

const postSchema = Joi.object({
  address: Joi.alternatives().try(
    Joi.string(),
    Joi.object({
      street: Joi.string().allow('', null),
      suburb: Joi.string().optional(),
      state: Joi.string().allow('', null),
      postcode: Joi.string().allow('', null)
    })
  ).required(),
  suburb: Joi.string().required(),
  salePrice: Joi.number().positive().required(),
  description: Joi.string().allow('', null)
});

const getSchema = Joi.object({
  suburb: Joi.string().optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  sortBy: Joi.string().valid('salePrice', 'createdAt').default('id'),
  order: Joi.string().valid('asc', 'desc').insensitive().default('asc')
});

module.exports = {
  postSchema,
  getSchema
};