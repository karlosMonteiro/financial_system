const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
    {
        // dono do produto (cada usuário vê só seus produtos)
        ownerId: { type: Number, required: true, index: true },
        // nome do produto (ex.: "Arroz 5kg")
        nome: { type: String, required: true, trim: true },
    },
    { timestamps: true, collection: 'produtos' }
);

// Index para busca por texto (barra de pesquisa)
productSchema.index({ nome: 'text' });

// Evita duplicados por usuário (mesmo nome exato)
productSchema.index({ ownerId: 1, nome: 1 }, { unique: true });

const Product = mongoose.model('Product', productSchema);
module.exports = Product;
