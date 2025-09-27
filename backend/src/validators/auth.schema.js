const { z } = require('zod');

// Helpers
const onlyDigits = (v) => String(v || '').replace(/\D/g, '');
const parseISODate = (v) => {
    // aceita 'YYYY-MM-DD'
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v || '').trim());
    if (!m) return null;
    const d = new Date(`${m[1]}-${m[2]}-${m[3]}T00:00:00.000Z`);
    // valida coerência (ex.: 2024-02-30 inválido)
    const ok =
        d.getUTCFullYear() === Number(m[1]) &&
        d.getUTCMonth() + 1 === Number(m[2]) &&
        d.getUTCDate() === Number(m[3]);
    return ok ? d : null;
};

// Registro: nome, cpf, dataNascimento(YYYY-MM-DD), senha, confirmarSenha
const registerSchema = z
    .object({
        nome: z.string().min(3, 'Nome muito curto').max(120, 'Nome muito longo').trim(),
        cpf: z
            .string()
            .transform(onlyDigits)
            .refine((v) => v.length === 11, { message: 'CPF deve ter 11 dígitos' }),
        dataNascimento: z
            .string()
            .refine((v) => !!parseISODate(v), { message: 'dataNascimento deve ser YYYY-MM-DD' }),
        senha: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres').max(128),
        confirmarSenha: z.string(),
    })
    .refine((data) => data.senha === data.confirmarSenha, {
        path: ['confirmarSenha'],
        message: 'As senhas não conferem',
    });

// Login: cpf, senha
const loginSchema = z.object({
    cpf: z
        .string()
        .transform(onlyDigits)
        .refine((v) => v.length === 11, { message: 'CPF deve ter 11 dígitos' }),
    senha: z.string().min(1, 'Informe a senha'),
});

// Normalizadores/parsed
function parseRegister(input) {
    const parsed = registerSchema.parse(input);
    return {
        nome: parsed.nome.trim(),
        cpf: onlyDigits(parsed.cpf),
        dataNascimento: parseISODate(parsed.dataNascimento), // Date
        senha: parsed.senha,
    };
}

function parseLogin(input) {
    const parsed = loginSchema.parse(input);
    return {
        cpf: onlyDigits(parsed.cpf),
        senha: parsed.senha,
    };
}

module.exports = {
    parseRegister,
    parseLogin,
};
