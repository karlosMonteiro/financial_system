require('dotenv').config();
const bcrypt = require('bcryptjs');
const { connectDB } = require('../config/db');
const User = require('../models/User');

(async () => {
    try {
        await connectDB();

        // Se já existe pelo menos 1 usuário, não cria nada
        const existingAny = await User.countDocuments();
        if (existingAny > 0) {
            console.log(`[seed] Já existem ${existingAny} usuário(s). Nada a fazer.`);
            process.exit(0);
        }

        // Você pode sobrescrever via variáveis de ambiente:
        // SEED_NOME, SEED_CPF (apenas dígitos), SEED_NASC (YYYY-MM-DD), SEED_SENHA
        const nome = process.env.SEED_NOME || 'Usuário Inicial';
        const cpf = (process.env.SEED_CPF || '11122233344').replace(/\D/g, ''); // 11 dígitos
        const nascStr = process.env.SEED_NASC || '1990-01-01';
        const senha = process.env.SEED_SENHA || 'admin123';

        // Validações mínimas
        if (cpf.length !== 11) throw new Error('SEED_CPF deve ter 11 dígitos.');
        const nasc = new Date(`${nascStr}T00:00:00.000Z`);
        if (isNaN(nasc.getTime())) throw new Error('SEED_NASC inválida. Use YYYY-MM-DD.');

        // Evita duplicar pelo CPF
        const existsCPF = await User.findOne({ cpf });
        if (existsCPF) {
            console.log('[seed] CPF já cadastrado, nada a criar.');
            process.exit(0);
        }

        const senhaHash = await bcrypt.hash(senha, 10);

        const user = await User.create({
            nome,
            cpf,
            dataNascimento: nasc,
            senhaHash,
            // id será atribuído automaticamente via Counter (começando em 0)
        });

        console.log('[seed] Usuário criado com sucesso:');
        console.log({
            id: user.id, // deve ser 0
            nome: user.nome,
            cpf: user.cpf,
            dataNascimento: user.dataNascimento.toISOString().slice(0, 10),
        });

        process.exit(0);
    } catch (err) {
        console.error('[seed] Erro:', err.message);
        process.exit(1);
    }
})();
