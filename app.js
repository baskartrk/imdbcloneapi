const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { testConnection } = require('./database/sequelize');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet()); 
app.use(cors()); 
app.use(morgan('dev')); 
app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));

app.use('/api/public/movies', require('./routes/public-movies'));
app.use('/api/public/actors', require('./routes/public-actors'));
app.use('/api/public/producers', require('./routes/public-producers'));
app.use('/api/public', require('./routes/public-relationships'));

const { authenticateToken } = require('./middleware/auth');


app.use('/api/auth', require('./routes/auth'));
app.use('/api/movies', authenticateToken, require('./routes/movies'));
app.use('/api/actors', authenticateToken, require('./routes/actors'));
app.use('/api/movies', authenticateToken, require('./routes/movie-actors'));
app.use('/api/movies', authenticateToken, require('./routes/movie-producers'));
app.use('/api/producers', authenticateToken, require('./routes/producers'));
app.use('/api/movies', authenticateToken, require('./routes/movie-ratings'));

const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
app.use(notFoundHandler);
app.use(errorHandler);

const startServer = async () => {
  try {
    const dbConnected = await testConnection();
    if (!dbConnected) {
      console.error('Failed to connect to database. Please check your database credentials and ensure MySQL is running.');
      process.exit(1);
    }
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
module.exports = app;
