const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('../docs/swagger.json');
const authRoutes = require('./routes/authRoutes');
const journeyRoutes = require('./routes/journeyRoutes');
const swaggerRoute = require('./routes/swaggerRoute');

const app = express();

app.use(express.json());
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use('/api/swagger', swaggerRoute);
app.use('/api/auth', authRoutes);
app.use('/api/journey', journeyRoutes);

app.get('/', (req, res) => {
  res.json({
    message: 'API Meus Hábitos ativa',
    docs: '/api-docs'
  });
});

module.exports = app;
