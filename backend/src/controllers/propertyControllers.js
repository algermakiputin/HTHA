const store = require('../store');
const { relationToAvg } = require('../utils');

/**
 * Controller for Property-related operations
 */
const propertyController = {
  
  // POST /properties
  addProperty: async (req, res, next) => {
    try {
      // Data is already validated and sanitized by our middleware
      const { address, salePrice, description, suburb } = req.body;

      const added = await store.addProperty({ 
        address, 
        salePrice: Number(salePrice), 
        description, 
        suburb 
      });

      return res.status(201).json(added);
    } catch (err) {
      console.error('Failed to add property:', err);
      // In a production app, we'd pass this to a global error handler
      return res.status(500).json({ error: 'Internal server error' });
    }
  },

  // GET /properties
  searchProperties: async (req, res, next) => {
    try {
      // Data is already validated/defaulted by validate(getSchema, 'query')
      const { suburb, page, limit, sortBy, order } = req.query;
      const offset = (page - 1) * limit;

      const { rows, total } = await store.queryProperties({ 
        suburb, 
        limit, 
        offset, 
        sortBy, 
        order 
      });

      // Fetch averages and map results
      let results;
      if (suburb) {
        const avg = await store.avgPriceForSuburb(suburb);
        results = rows.map(p => ({
          id: p.id,
          address: p.addressJson ? JSON.parse(p.addressJson) : p.addressText,
          salePrice: p.salePrice,
          relationToSuburbAvg: relationToAvg(p.salePrice, avg),
          suburbAvg: avg === null ? null : Number(avg),
          suburb: p.suburb,
          description: p.description,
          createdAt: p.createdAt
        }));
      } else {
        results = rows.map(r => ({
          id: r.id,
          address: r.addressJson ? JSON.parse(r.addressJson) : r.addressText,
          salePrice: r.salePrice,
          relationToSuburbAvg: relationToAvg(r.salePrice, r.suburbAvg),
          suburbAvg: r.suburbAvg === null ? null : Number(r.suburbAvg),
          suburb: r.suburb,
          description: r.description,
          createdAt: r.createdAt
        }));
      }

      return res.json({ 
        count: total, 
        page, 
        limit, 
        totalPages: Math.ceil(total / limit),
        results 
      });
    } catch (err) {
      console.error('Failed to query properties:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
  },

  // DELETE /properties/:id
  deleteProperty: async (req, res) => {
    const id = Number(req.params.id);
    try {
      const deleted = await store.deleteProperty(id);
      if (!deleted) return res.status(404).json({ error: 'Property not found' });
      return res.status(204).send();
    } catch (err) {
      return res.status(500).json({ error: 'Internal server error' });
    }
  }
  ,
  // DELETE /properties  (delete all)
  deleteAll: async (req, res) => {
    try {
      await store.reset();
      return res.status(204).send();
    } catch (err) {
      console.error('Failed to delete all properties:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }
};

module.exports = propertyController;