var UserModel = require('../models/userModel.js');

// logika za korisnike
module.exports = {

    // lista korisnika
    list: function (req, res) {
        UserModel.find().select('username createdAt').exec(function (err, users) {
            if (err) {
                return res.status(500).json({
                    message: 'Error when getting user.',
                    error: err
                });
            }

            return res.json(users);
        });
    },

    // prikaz jednog korisnika
    show: function (req, res) {
        var id = req.params.id;

        UserModel.findOne({_id: id}).select('username createdAt').exec(function (err, user) {
            if (err) {
                return res.status(500).json({
                    message: 'Error when getting user.',
                    error: err
                });
            }

            if (!user) {
                return res.status(404).json({
                    message: 'No such user'
                });
            }

            return res.json(user);
        });
    },

    // registracija korisnika
    create: function (req, res) {
        if (!req.body.username || !req.body.password || !req.body.email) {
            return res.status(400).json({
                message: 'Username, email and password are required.'
            });
        }

        if (req.body.password.length < 8) {
            return res.status(400).json({
                message: 'Password must contain at least 8 characters.'
            });
        }

        var user = new UserModel({
			username : req.body.username,
			password : req.body.password,
			email : req.body.email
        });

        user.save(function (err, user) {
            if (err) {
                if (err.code === 11000) {
                    return res.status(409).json({
                        message: 'Username already exists.'
                    });
                }

                return res.status(500).json({
                    message: 'Error when creating user',
                    error: err.message
                });
            }

            return res.status(201).json(user);
        });
    },

    // izmjena korisnika
    update: function (req, res) {
        var id = req.params.id;

        UserModel.findOne({_id: id}, function (err, user) {
            if (err) {
                return res.status(500).json({
                    message: 'Error when getting user',
                    error: err
                });
            }

            if (!user) {
                return res.status(404).json({
                    message: 'No such user'
                });
            }

            if (req.body.password && req.body.password.length < 8) {
                return res.status(400).json({
                    message: 'Password must contain at least 8 characters.'
                });
            }

            user.username = req.body.username ? req.body.username : user.username;
			user.password = req.body.password ? req.body.password : user.password;
			user.email = req.body.email ? req.body.email : user.email;

            user.save(function (err, user) {
                if (err) {
                    return res.status(500).json({
                        message: 'Error when updating user.',
                        error: err
                    });
                }

                return res.json(user);
            });
        });
    },

    // brisanje korisnika
    remove: function (req, res) {
        var id = req.params.id;

        UserModel.findByIdAndRemove(id, function (err, user) {
            if (err) {
                return res.status(500).json({
                    message: 'Error when deleting the user.',
                    error: err
                });
            }

            return res.status(204).json();
        });
    },

    // prijava korisnika
    login: function(req, res, next){
        UserModel.authenticate(req.body.username, req.body.password, function(err, user){
            if(err || !user){
                return res.status(401).json({
                    message: 'Wrong username or password.'
                });
            }
            req.session.regenerate(function(sessionError) {
                if (sessionError) {
                    return next(sessionError);
                }

                req.session.userId = user._id;
                return res.json(user);
            });
        });
    },

    // podaci trenutno prijavljenog korisnika
    profile: function(req, res,next){
        UserModel.findById(req.session.userId)
        .exec(function(error, user){
            if(error){
                return next(error);
            } else{
                if(user===null){
                    var err = new Error('Not authorized, go back!');
                    err.status = 400;
                    return next(err);
                } else{
                    return res.json(user);
                }
            }
        });
    },

    // odjava i brisanje sesije
    logout: function(req, res, next){
        if(req.session){
            req.session.destroy(function(err){
                if(err){
                    return next(err);
                } else{
                    res.clearCookie('rain.sid');
                    return res.json({});
                }
            });
        }
    }
};
