var express = require('express');
var router = express.Router();
var userController = require('../controllers/userController.js');

// zastita ruta za prijavljene korisnike
function requiresLogin(req, res, next){
    if(req.session && req.session.userId){
        return next();
    }

    return res.status(401).json({ message: 'You must be logged in.' });
}

function requiresSameUser(req, res, next){
    if (String(req.session.userId) !== req.params.id) {
        return res.status(403).json({ message: 'You can only change your own account.' });
    }

    return next();
}

// citanje korisnika
router.get('/', userController.list);
router.get('/profile', requiresLogin, userController.profile);
router.get('/:id', userController.show);

// kreiranje i prijava korisnika
router.post('/', userController.create);
router.post('/login', userController.login);
router.post('/logout', requiresLogin, userController.logout);

// izmjena i brisanje korisnika
router.put('/:id', requiresLogin, requiresSameUser, userController.update);
router.delete('/:id', requiresLogin, requiresSameUser, userController.remove);

module.exports = router;
