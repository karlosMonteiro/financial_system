const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
    {
        // Catálogo global: apenas o nome do produto
        nome: { type: String, required: true, trim: true, unique: true },
    },
    { timestamps: true, collection: 'produtos' }
);

// Index de texto para busca por nome
productSchema.index({ nome: 'text' });

const Product = mongoose.model('Product', productSchema);
module.exports = Product;
