var mongoose = require('mongoose');
var bcrypt = require('bcrypt');
var Schema   = mongoose.Schema;

// osnovni podaci korisnika
var userSchema = new Schema({
	username: {
		type: String,
		required: true,
		unique: true,
		trim: true,
		minlength: 3,
		maxlength: 40
	},
	password: {
		type: String,
		required: true,
		minlength: 8
	},
	email: {
		type: String,
		required: true,
		unique: true,
		trim: true,
		lowercase: true,
		match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
	}
}, {
	timestamps: true
});

// hesiranje lozinke prije snimanja
userSchema.pre('save', function(next){
	var user = this;
	if (!user.isModified('password')) {
		return next();
	}
	bcrypt.hash(user.password, 10, function(err, hash){
		if(err){
			return next(err);
		}
		user.password = hash;
		next();
	});
});

// provjera podataka za prijavu
userSchema.statics.authenticate = function(username, password, callback){
	this.findOne({username: username})
	.exec(function(err, user){
		if(err){
			return callback(err);
		} else if(!user) {
			var err = new Error("User not found.");
			err.status = 401;
			return callback(err);
		}
		bcrypt.compare(password, user.password, function(err, result){
			if(result === true){
				return callback(null, user);
			} else{
				return callback();
			}
		});

	});
}

// sakrivanje lozinke u json odgovoru
userSchema.methods.toJSON = function() {
	var user = this.toObject();
	delete user.password;
	return user;
};

var User = mongoose.model('user', userSchema);
module.exports = User;
