var express = require('express');
var multer = require('multer');
var path = require('path');
var crypto = require('crypto');

var imageExtensions = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/gif': '.gif'
};

var storage = multer.diskStorage({
    destination: path.join(__dirname, '..', 'public', 'images'),
    filename: function(req, file, callback) {
        var filename = crypto.randomBytes(16).toString('hex') + imageExtensions[file.mimetype];
        callback(null, filename);
    }
});

var upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    },
    fileFilter: function(req, file, callback) {
        if (!imageExtensions[file.mimetype]) {
            var error = new Error('Only JPEG, PNG, WebP, and GIF images are allowed.');
            error.status = 415;
            return callback(error);
        }

        return callback(null, true);
    }
});

var router = express.Router();
var photoController = require('../controllers/photoController.js');

// zastita ruta za prijavljene korisnike
function requiresLogin(req, res, next){
    if(req.session && req.session.userId){
        return next();
    } else{
        var err = new Error("You must be logged in to view this page");
        err.status = 401;
        return next(err);
    }
}

// javne rute za slike
router.get('/', photoController.list);
router.get('/ranked', photoController.ranked);
router.get('/:id', photoController.show);

// akcije koje traze prijavu
router.post('/', requiresLogin, upload.single('image'), photoController.create);
router.post('/:id/vote', requiresLogin, photoController.vote);
router.post('/:id/comments', requiresLogin, photoController.comment);
router.post('/:id/report', requiresLogin, photoController.report);

module.exports = router;
