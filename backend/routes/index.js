var express = require('express');
var router = express.Router();

// osnovna provjera api-ja
router.get('/', function(req, res, next) {
  res.json({
    message: 'Image sharing API',
    endpoints: ['/users', '/users/login', '/users/profile', '/photos']
  });
});

module.exports = router;
