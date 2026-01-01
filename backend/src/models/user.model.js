const mongoose = require('mongoose');
// const validator = require('validator');
const bcrypt = require('bcrypt');
const crypto = require('crypto');

const userSchema = mongoose.Schema({
    _id: { type: mongoose.Schema.Types.ObjectId, auto: true },

    username: { type: String, required: true, unique: true, maxlength: 20 },
    password: { type: String, required: true },
    full_name: { type: String, required: true, maxlength: 50 },
    email: { type: String, required: true, unique: true, maxlength: 100 },
    phone: { type: String, required: true, maxlength: 10 },
    gender: { type: String, enum: ['male', 'female', 'other'], default: 'other' },
    dob: { type: Date },
    active_token: { type: String },
    active_token_expires: { type: Date },
    role: {
        type: String,
        enum: ["user", "supplier", "admin"],
        default: "user",
        required: true
    },
    status: {
        type: String,
        enum: ["active", "inactive", "banned"],
        default: "inactive"
    },

    created_at: { type: Date, default: Date.now },
});

// Hash password before save
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        return next();
    }

    this.password = await bcrypt.hash(this.password, process.env.BCRYPT_SALT_ROUNDS * 1);
    next();
});

// Compare password before login
userSchema.methods.comparePassword = async function (candidatePassword, userPassword) {
    return await bcrypt.compare(candidatePassword, userPassword);
};

userSchema.methods.createActiveToken = function () {
    const token = crypto.randomBytes(16).toString('hex');
    this.active_token = token;
    this.active_token_expires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
    return token;
};



const User = mongoose.models.User || mongoose.model('User', userSchema);

module.exports = User;
