const mongoose = require("mongoose");
const slugify = require("slugify");

const categorySchema = new mongoose.Schema(
    {
        _id: { type: mongoose.Schema.Types.ObjectId, auto: true },
        name: { type: String, required: true, unique: true, maxlength: 50 },
        value: { type: String }, // slug lưu ở đây
        group: { type: String, required: true, maxlength: 50 },
        group_value: { type: String },
        created_at: { type: Date, default: Date.now },
    },
    { collection: "categories" }
);

// Pre-save middleware to generate slug from name (insert )
categorySchema.pre("save", function (next) {
    if (this.isModified("name")) {
        this.value = slugify(this.name, { lower: true, strict: true, locale: "vi" });
    }
    if (this.isModified("group")) {
        this.group_value = slugify(this.group, { lower: true, strict: true, locale: "vi" });
    }
    next();
});

// Pre-insertMany middleware to generate slugs for multiple documents
categorySchema.pre("insertMany", function (next, docs) {
    for (let doc of docs) {
        if (doc.name && !doc.value) {
            doc.value = slugify(doc.name, { lower: true, strict: true, locale: "vi" });
        }
        if (doc.group && !doc.group_value) {
            doc.group_value = slugify(doc.group, { lower: true, strict: true, locale: "vi" });
        }
    }

    next();
});

const Category = mongoose.models.Category || mongoose.model('Category', categorySchema);

module.exports = Category;
