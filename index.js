
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models/index'); // also fine


const authRoutes = require('./routes/auth');
const assignmentRoutes = require('./routes/assignments');
const { authenticateJWT } = require('./middleware/auth');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/assignments', authenticateJWT, assignmentRoutes);

const PORT = process.env.PORT || 5000;

sequelize
  .sync({ alter: true }) // in dev: { force: true } or alter: true
  .then(() => {
    console.log('DB synced');
    app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
  })
  .catch((err) => {
    console.error('DB sync error:', err);
  });
