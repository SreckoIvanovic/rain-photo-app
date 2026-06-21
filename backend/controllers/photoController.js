var PhotoModel = require('../models/photoModel.js');
var fs = require('fs');
var REPORT_LIMIT = 3;

function removeUploadedFile(file) {
    if (file && file.path) {
        fs.promises.unlink(file.path).catch(function() {});
    }
}

// provjera prijave
function isLoggedIn(req) {
    return req.session && req.session.userId;
}

// dopuna podataka o autorima
function populatePhoto(query) {
    return query
        .populate('postedBy', 'username')
        .populate('comments.postedBy', 'username');
}

module.exports = {
    // lista javnih slika
    list: async function (req, res) {
        try {
            var photos = await PhotoModel.find({ hidden: { $ne: true } })
                .sort({ createdAt: -1 })
                .populate('postedBy', 'username');

            return res.json(photos);
        } catch (err) {
            return res.status(500).json({
                message: 'Error when getting photos.',
                error: err.message
            });
        }
    },

    // detalji jedne slike
    show: async function (req, res) {
        try {
            var photo = await populatePhoto(PhotoModel.findOne({
                _id: req.params.id,
                hidden: { $ne: true }
            }));

            if (!photo) {
                return res.status(404).json({ message: 'No such photo' });
            }

            return res.json(photo);
        } catch (err) {
            return res.status(500).json({
                message: 'Error when getting photo.',
                error: err.message
            });
        }
    },

    // dodavanje nove slike
    create: async function (req, res) {
        if (!req.file) {
            return res.status(400).json({ message: 'Image is required.' });
        }

        if (!req.body.title || !req.body.title.trim()) {
            removeUploadedFile(req.file);
            return res.status(400).json({ message: 'Title is required.' });
        }

        try {
            var photo = new PhotoModel({
                title: req.body.title.trim(),
                message: (req.body.message || '').trim(),
                path: '/images/' + req.file.filename,
                postedBy: req.session.userId
            });

            await photo.save();
            await photo.populate('postedBy', 'username');

            return res.status(201).json(photo);
        } catch (err) {
            removeUploadedFile(req.file);
            return res.status(500).json({
                message: 'Error when creating photo.',
                error: err.message
            });
        }
    },

    // glasanje za sliku
    vote: async function (req, res) {
        if (!isLoggedIn(req)) {
            return res.status(401).json({ message: 'You must be logged in.' });
        }

        var value = Number(req.body.value);
        if (value !== 1 && value !== -1) {
            return res.status(400).json({ message: 'Vote must be 1 or -1.' });
        }

        try {
            var photo = await PhotoModel.findById(req.params.id);

            if (!photo || photo.hidden) {
                return res.status(404).json({ message: 'No such photo' });
            }

            var existingVote = photo.votes.find(function (vote) {
                return vote.user.toString() === req.session.userId.toString();
            });

            if (existingVote) {
                existingVote.value = value;
            } else {
                photo.votes.push({
                    user: req.session.userId,
                    value: value
                });
            }

            await photo.save();
            var populatedPhoto = await populatePhoto(PhotoModel.findById(photo._id));
            return res.json(populatedPhoto);
        } catch (err) {
            return res.status(500).json({
                message: 'Error when voting for photo.',
                error: err.message
            });
        }
    },

    // dodavanje komentara
    comment: async function (req, res) {
        if (!isLoggedIn(req)) {
            return res.status(401).json({ message: 'You must be logged in.' });
        }

        if (!req.body.text || !req.body.text.trim()) {
            return res.status(400).json({ message: 'Comment is required.' });
        }

        try {
            var photo = await PhotoModel.findById(req.params.id);

            if (!photo || photo.hidden) {
                return res.status(404).json({ message: 'No such photo' });
            }

            photo.comments.push({
                text: req.body.text,
                postedBy: req.session.userId
            });

            await photo.save();
            var populatedPhoto = await populatePhoto(PhotoModel.findById(photo._id));
            return res.status(201).json(populatedPhoto);
        } catch (err) {
            return res.status(500).json({
                message: 'Error when adding comment.',
                error: err.message
            });
        }
    },

    // prijava neprikladne slike
    report: async function (req, res) {
        if (!isLoggedIn(req)) {
            return res.status(401).json({ message: 'You must be logged in.' });
        }

        try {
            var photo = await PhotoModel.findById(req.params.id);

            if (!photo || photo.hidden) {
                return res.status(404).json({ message: 'No such photo' });
            }

            var alreadyReported = photo.reports.find(function (report) {
                return report.user.toString() === req.session.userId.toString();
            });

            if (!alreadyReported) {
                photo.reports.push({ user: req.session.userId });
            }

            if (photo.reports.length >= REPORT_LIMIT) {
                photo.hidden = true;
            }

            await photo.save();

            return res.json({
                hidden: photo.hidden,
                reportCount: photo.reports.length
            });
        } catch (err) {
            return res.status(500).json({
                message: 'Error when reporting photo.',
                error: err.message
            });
        }
    },

    // sortiranje po popularnosti
    ranked: async function (req, res) {
        try {
            var photos = await PhotoModel.find({ hidden: { $ne: true } })
                .populate('postedBy', 'username');

            var rankedPhotos = photos.sort(function (a, b) {
                return decayScore(b) - decayScore(a);
            });

            return res.json(rankedPhotos);
        } catch (err) {
            return res.status(500).json({
                message: 'Error when getting ranked photos.',
                error: err.message
            });
        }
    }
};

function decayScore(photo) {
    // starije slike postepeno gube vrijednost
    var ageHours = (Date.now() - new Date(photo.createdAt).getTime()) / 3600000;
    return photo.voteCount / Math.pow(ageHours + 2, 1.5);
}
