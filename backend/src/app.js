const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const propertyRoutes = require('./routes/propertyRoutes');

const app = express();

// Middleware
app.use(morgan('dev'));
// Enable CORS for all origins (adjust in production as needed)
app.use(cors());
app.use(express.json());

// Routes
app.use('/properties', propertyRoutes);

// Global 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

module.exports = app;