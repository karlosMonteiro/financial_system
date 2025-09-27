const { Router } = require('express');
const { requireAuth } = require('../middlewares/auth');
const {
    createList,
    listLists,
    getListById,
    updateList,
} = require('../controllers/lists.controller');

const router = Router();

// Todas as rotas exigem autenticação
router.use(requireAuth);

// Criar lista
router.post('/', createList);

// Listar listas (filtros opcionais: status, from, to)
router.get('/', listLists);

// Obter uma lista pelo ID
router.get('/:id', getListById);

// Atualizar lista (set / upsertItem / removeItem)
router.put('/:id', updateList);

module.exports = router;
