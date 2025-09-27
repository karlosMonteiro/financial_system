const { Router } = require('express');
const { requireAuth } = require('../middlewares/auth');
const { createProduct, listProducts } = require('../controllers/products.controller');

const router = Router();

// Todas as rotas de produtos exigem autenticação
router.use(requireAuth);

// Criar produto
router.post('/', createProduct);

// Listar / buscar produtos (?search=)
router.get('/', listProducts);

module.exports = router;
