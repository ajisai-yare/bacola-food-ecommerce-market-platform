const mongoose = require('mongoose');
const slugify = require('slugify');

const supplierSchema = new mongoose.Schema({
    _id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    store_name: { type: String, required: true, maxlength: 100 },
    slug: { type: String, required: true, maxlength: 100, unique: true },
    display_name: { type: String, maxlength: 100 },
    business_license: { type: String, required: true, maxlength: 50 },
    address: { type: String, required: true, maxlength: 200 },
    contact_phone: { type: String, maxlength: 10 },
    status: { type: String, enum: ["pending", "active", "suspended"], default: "pending" },
    approved_at: { type: Date },
    created_at: { type: Date, default: Date.now }
}, { collection: "suppliers" });

supplierSchema.pre('validate', function (next) {
    if (this.store_name) {
        this.slug = slugify(this.store_name, { lower: true, strict: true });
    }
    next();
});


const Supplier = mongoose.models.Supplier || mongoose.model('Supplier', supplierSchema);

module.exports = Supplier;
