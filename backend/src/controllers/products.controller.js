const Product = require('../models/Product');

/**
 * POST /api/products
 * body: { nome }
 * Cria um produto no CATÁLOGO GLOBAL (sem dono). Qualquer usuário autenticado pode criar.
 */
async function createProduct(req, res) {
    const { nome } = req.body || {};

    if (!nome || String(nome).trim().length < 2) {
        return res.status(400).json({ error: 'Informe um nome de produto válido.' });
    }

    try {
        const doc = await Product.create({
            nome: String(nome).trim(),
        });
        return res.status(201).json(doc);
    } catch (err) {
        if (err?.code === 11000) {
            return res.status(409).json({ error: 'Já existe um produto com este nome no catálogo.' });
        }
        return res.status(500).json({ error: 'Erro ao criar produto.' });
    }
}

/**
 * GET /api/products?search=arroz
 * Busca no catálogo global (sem dono).
 * - Se search vier, usa text search; senão, lista recentes.
 */
async function listProducts(req, res) {
    const { search } = req.query || {};
    const q = {};

    if (search && String(search).trim().length > 0) {
        q.$text = { $search: String(search).trim() };
    }

    try {
        const cursor = Product.find(q)
            .sort(search ? { score: { $meta: 'textScore' } } : { createdAt: -1 })
            .limit(20);

        if (search) cursor.select({ score: { $meta: 'textScore' }, nome: 1 });

        const items = await cursor.lean();
        return res.json(items);
    } catch (_err) {
        return res.status(500).json({ error: 'Erro ao listar produtos.' });
    }
}

module.exports = {
    createProduct,
    listProducts,
};
