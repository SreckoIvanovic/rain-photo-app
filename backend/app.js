var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var cors = require('cors');
var mongoose = require('mongoose');
var session = require('express-session');
var MongoStore = require('connect-mongo');

var mongoDB = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/rain_photo_app';
var sessionSecret = process.env.SESSION_SECRET;
var allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:3000')
  .split(',')
  .map(function(origin) { return origin.trim(); })
  .filter(Boolean);

if (!sessionSecret || sessionSecret.length < 32) {
  throw new Error('SESSION_SECRET must contain at least 32 characters.');
}

mongoose.set('strictQuery', false);
mongoose.connect(mongoDB).catch(function(error) {
  console.error('MongoDB connection error:', error.message);
});

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/userRoutes');
var photosRouter = require('./routes/photoRoutes');

var app = express();

if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

app.use(cors({
  credentials: true,
  origin: function(origin, callback) {
    if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      return callback(null, true);
    }

    var error = new Error('The configured CORS policy rejected this origin.');
    error.status = 403;
    return callback(error);
  }
}));

app.use(logger(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  name: 'rain.sid',
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: mongoDB }),
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 1000 * 60 * 60 * 24 * 7
  }
}));

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/photos', photosRouter);

app.use(function(req, res, next) {
  next(createError(404));
});

app.use(function(err, req, res, next) {
  var status = err.status || 500;
  var message = status >= 500 && process.env.NODE_ENV === 'production'
    ? 'Internal server error.'
    : err.message;

  res.status(status).json({ message: message || 'Request failed.' });
});

module.exports = app;
