var mongoose = require('mongoose');
var Schema   = mongoose.Schema;

// jedan glas korisnika
var voteSchema = new Schema({
	user: {
		type: Schema.Types.ObjectId,
		ref: 'user',
		required: true
	},
	value: {
		type: Number,
		enum: [1, -1],
		required: true
	}
}, {
	_id: false
});

// jedan komentar na slici
var commentSchema = new Schema({
	text: {
		type: String,
		required: true,
		trim: true,
		maxlength: 1000
	},
	postedBy: {
		type: Schema.Types.ObjectId,
		ref: 'user',
		required: true
	}
}, {
	timestamps: true
});

// jedna prijava slike
var reportSchema = new Schema({
	user: {
		type: Schema.Types.ObjectId,
		ref: 'user',
		required: true
	}
}, {
	_id: false,
	timestamps: true
});

// glavni zapis slike
var photoSchema = new Schema({
	title: {
		type: String,
		required: true,
		trim: true,
		maxlength: 120
	},
	message: {
		type: String,
		trim: true,
		default: '',
		maxlength: 2000
	},
	path: {
		type: String,
		required: true
	},
	postedBy: {
		type: Schema.Types.ObjectId,
		ref: 'user',
		required: true
	},
	votes: {
		type: [voteSchema],
		default: []
	},
	comments: {
		type: [commentSchema],
		default: []
	},
	reports: {
		type: [reportSchema],
		default: []
	},
	hidden: {
		type: Boolean,
		default: false
	}
}, {
	timestamps: true,
	toJSON: { virtuals: true },
	toObject: { virtuals: true }
});

// ukupan skor glasova
photoSchema.virtual('voteCount').get(function() {
	return this.votes.reduce(function(total, vote) {
		return total + vote.value;
	}, 0);
});

// broj lajkova
photoSchema.virtual('likeCount').get(function() {
	return this.votes.filter(function(vote) {
		return vote.value === 1;
	}).length;
});

// broj dislajkova
photoSchema.virtual('dislikeCount').get(function() {
	return this.votes.filter(function(vote) {
		return vote.value === -1;
	}).length;
});

// broj prijava
photoSchema.virtual('reportCount').get(function() {
	return this.reports.length;
});

module.exports = mongoose.model('photo', photoSchema);
