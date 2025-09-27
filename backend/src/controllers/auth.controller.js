const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { parseRegister, parseLogin } = require('../validators/auth.schema');

const JWT_SECRET = process.env.JWT_SECRET || 'change-me-please';
const JWT_EXPIRES_IN = '7d';

// Gera token JWT básico com id numérico e mongo _id como sub
function signToken(user) {
    return jwt.sign(
        {
            uid: user._id.toString(),
            id: user.id,
            nome: user.nome,
        },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
    );
}

/**
 * POST /api/auth/register
 * body: { nome, cpf, dataNascimento: 'YYYY-MM-DD', senha, confirmarSenha }
 */
async function register(req, res) {
    const { nome, cpf, dataNascimento, senha } = parseRegister(req.body);

    // Verifica se já existe usuário com o mesmo CPF
    const exists = await User.findByCPF(cpf);
    if (exists) {
        return res.status(409).json({ error: 'CPF já cadastrado' });
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const user = await User.create({
        nome,
        cpf,
        dataNascimento,
        senhaHash,
    });

    const token = signToken(user);
    res.status(201).json({
        token,
        user: {
            id: user.id,
            nome: user.nome,
            cpf: user.cpf,
            dataNascimento: user.dataNascimento,
            createdAt: user.createdAt,
        },
    });
}

/**
 * POST /api/auth/login
 * body: { cpf, senha }
 */
async function login(req, res) {
    const { cpf, senha } = parseLogin(req.body);

    const user = await User.findByCPF(cpf);
    if (!user) {
        return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    const ok = await user.verifyPassword(senha);
    if (!ok) {
        return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    const token = signToken(user);
    res.json({
        token,
        user: {
            id: user.id,
            nome: user.nome,
            cpf: user.cpf,
            dataNascimento: user.dataNascimento,
            createdAt: user.createdAt,
        },
    });
}

module.exports = {
    register,
    login,
};
