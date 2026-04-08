const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const routes = require('./routes');
const { errorMiddleware } = require('./middlewares/error.middleware');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

app.get('/', (req, res) => {
  res.json({ success: true, message: 'Barbearia Premium API', data: { ok: true } });
});

app.get('/health', (req, res) => {
  res.json({ success: true, message: 'OK', data: { service: 'barbearia-api' } });
});

app.use('/api', routes);

app.use(errorMiddleware);

module.exports = app;

