const mongoose = require('mongoose');
const ShoppingList = require('../models/ShoppingList');
const Product = require('../models/Product');

/**
 * POST /api/lists
 * body: { titulo, dateScheduled?, status?, notes? }
 */
async function createList(req, res) {
    const ownerId = req.user?.id;
    if (ownerId === undefined || ownerId === null) {
        return res.status(401).json({ error: 'Não autenticado.' });
    }

    const { titulo, dateScheduled = null, status = 'draft', notes = '' } = req.body || {};
    if (!titulo || String(titulo).trim().length < 2) {
        return res.status(400).json({ error: 'Informe um título válido para a lista.' });
    }

    try {
        const doc = await ShoppingList.create({
            ownerId,
            titulo: String(titulo).trim(),
            dateScheduled: dateScheduled ? new Date(dateScheduled) : null,
            status,
            notes,
            items: [],
        });
        return res.status(201).json(doc);
    } catch (_err) {
        return res.status(500).json({ error: 'Erro ao criar lista.' });
    }
}

/**
 * GET /api/lists?status=&from=&to=
 * Lista as listas do usuário.
 * - status: (draft|planned|purchased|archived)
 * - from/to: intervalos de data para dateScheduled (YYYY-MM-DD)
 */
async function listLists(req, res) {
    const ownerId = req.user?.id;
    if (ownerId === undefined || ownerId === null) {
        return res.status(401).json({ error: 'Não autenticado.' });
    }

    const { status, from, to } = req.query || {};
    const q = { ownerId };

    if (status) q.status = status;
    if (from || to) {
        q.dateScheduled = {};
        if (from) q.dateScheduled.$gte = new Date(`${from}T00:00:00.000Z`);
        if (to) q.dateScheduled.$lte = new Date(`${to}T23:59:59.999Z`);
    }

    try {
        const items = await ShoppingList.find(q).sort({ createdAt: -1 }).lean();
        return res.json(items);
    } catch (_err) {
        return res.status(500).json({ error: 'Erro ao listar listas.' });
    }
}

/**
 * GET /api/lists/:id
 */
async function getListById(req, res) {
    const ownerId = req.user?.id;
    if (ownerId === undefined || ownerId === null) {
        return res.status(401).json({ error: 'Não autenticado.' });
    }

    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ error: 'ID inválido.' });
    }

    const doc = await ShoppingList.findById(id).lean();
    if (!doc || doc.ownerId !== ownerId) {
        return res.status(404).json({ error: 'Lista não encontrada.' });
    }
    return res.json(doc);
}

/**
 * PUT /api/lists/:id
 * body pode conter uma ou mais operações:
 * - set: { titulo?, notes?, status?, dateScheduled? }
 * - upsertItem: { productId, qty, unitPrice, nomeProdutoSnapshot? }
 * - removeItem: { productId }
 *
 * OBS: Catálogo de produtos é GLOBAL — apenas checamos se o productId existe.
 */
async function updateList(req, res) {
    const ownerId = req.user?.id;
    if (ownerId === undefined || ownerId === null) {
        return res.status(401).json({ error: 'Não autenticado.' });
    }

    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ error: 'ID inválido.' });
    }

    const list = await ShoppingList.findById(id);
    if (!list || list.ownerId !== ownerId) {
        return res.status(404).json({ error: 'Lista não encontrada.' });
    }

    const { set, upsertItem, removeItem } = req.body || {};

    // Atualizações simples
    if (set && typeof set === 'object') {
        if (set.titulo !== undefined) list.titulo = String(set.titulo).trim();
        if (set.notes !== undefined) list.notes = String(set.notes);
        if (set.status !== undefined) list.status = set.status;
        if (set.dateScheduled !== undefined) {
            list.dateScheduled = set.dateScheduled ? new Date(set.dateScheduled) : null;
        }
    }

    // Upsert de item (adiciona/atualiza)
    if (upsertItem && typeof upsertItem === 'object') {
        const { productId, qty, unitPrice, nomeProdutoSnapshot } = upsertItem;

        if (!mongoose.isValidObjectId(productId)) {
            return res.status(400).json({ error: 'productId inválido.' });
        }

        // Catálogo global: apenas verifica existência do produto
        const prod = await Product.findById(productId).lean();
        if (!prod) {
            return res.status(400).json({ error: 'Produto não encontrado no catálogo.' });
        }

        list.upsertItem(productId, {
            qty: qty !== undefined ? Number(qty) : undefined,
            unitPrice: unitPrice !== undefined ? Number(unitPrice) : undefined,
            nomeProdutoSnapshot: nomeProdutoSnapshot ?? prod.nome,
        });
    }

    // Remover item
    if (removeItem && typeof removeItem === 'object') {
        const { productId } = removeItem;
        if (!mongoose.isValidObjectId(productId)) {
            return res.status(400).json({ error: 'productId inválido.' });
        }
        const pid = productId.toString();
        list.items = (list.items || []).filter((i) => i.productId?.toString?.() !== pid);
        list.markModified('items');
    }

    try {
        await list.save();
        const updated = await ShoppingList.findById(id).lean();
        return res.json(updated);
    } catch (_err) {
        return res.status(500).json({ error: 'Erro ao atualizar lista.' });
    }
}

module.exports = {
    createList,
    listLists,
    getListById,
    updateList,
};
