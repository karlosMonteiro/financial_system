const mongoose = require('mongoose');

const listItemSchema = new mongoose.Schema(
    {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
        nomeProdutoSnapshot: { type: String, trim: true },
        qty: { type: Number, required: true, min: 0.0001 },
        unitPrice: { type: Number, required: true, min: 0 },
    },
    { _id: false }
);

const shoppingListSchema = new mongoose.Schema(
    {
        ownerId: { type: Number, required: true, index: true },
        titulo: { type: String, required: true, trim: true },
        items: { type: [listItemSchema], default: [] },
        dateScheduled: { type: Date, default: null, index: true },
        status: { type: String, enum: ['draft', 'planned', 'purchased', 'archived'], default: 'draft', index: true },
        notes: { type: String, trim: true, default: '' },
    },
    { timestamps: true, collection: 'shopping_lists' }
);

shoppingListSchema.index({ ownerId: 1, createdAt: -1 });
shoppingListSchema.index({ ownerId: 1, status: 1 });
shoppingListSchema.index({ ownerId: 1, dateScheduled: 1 });

shoppingListSchema.virtual('total').get(function () {
    return (this.items || []).reduce((sum, it) => sum + Number(it.qty) * Number(it.unitPrice), 0);
});

shoppingListSchema.methods.upsertItem = function (productId, { qty, unitPrice, nomeProdutoSnapshot }) {
    const pid = productId?.toString?.() || String(productId);
    const items = this.items || [];
    const idx = items.findIndex((i) => i.productId?.toString?.() === pid);
    if (idx >= 0) {
        if (qty !== undefined) items[idx].qty = qty;
        if (unitPrice !== undefined) items[idx].unitPrice = unitPrice;
        if (nomeProdutoSnapshot !== undefined) items[idx].nomeProdutoSnapshot = nomeProdutoSnapshot;
    } else {
        items.push({ productId, qty: qty ?? 1, unitPrice: unitPrice ?? 0, nomeProdutoSnapshot });
    }
    this.markModified('items');
    return this;
};

const ShoppingList = mongoose.model('ShoppingList', shoppingListSchema);
module.exports = ShoppingList;
