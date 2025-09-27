const { Router } = require('express');
const { register, login } = require('../controllers/auth.controller');

const router = Router();

// Registro de usuário (nome, cpf, dataNascimento, senha, confirmarSenha)
router.post('/register', register);

// Login (cpf, senha)
router.post('/login', login);

module.exports = router;
