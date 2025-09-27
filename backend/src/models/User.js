const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Counter = require('./Counter');

/**
 * Usuário final (perfil único: USER CLIENTE)
 * - id: numérico sequencial começando em 0
 * - nome: string
 * - cpf: string (armazenado somente dígitos), único por usuário
 * - dataNascimento: Date
 * - senhaHash: string (hash bcrypt)
 */
const userSchema = new mongoose.Schema(
    {
        id: { type: Number, unique: true, index: true }, // sequencial 0,1,2,...
        nome: { type: String, required: true, trim: true },
        cpf: { type: String, required: true, unique: true, index: true }, // apenas dígitos
        dataNascimento: { type: Date, required: true },
        senhaHash: { type: String, required: true },
    },
    { timestamps: true, collection: 'users' }
);

// Normaliza CPF para somente dígitos antes de validar/salvar
userSchema.pre('validate', function (next) {
    if (this.cpf) {
        this.cpf = String(this.cpf).replace(/\D/g, '');
    }
    next();
});

// Atribui ID sequencial somente na criação (primeiro doc => 0)
userSchema.pre('save', async function (next) {
    if (this.isNew && (this.id === undefined || this.id === null)) {
        try {
            const nextId = await Counter.getNextSequence('users');
            this.id = nextId; // 0, 1, 2, ...
        } catch (err) {
            return next(err);
        }
    }
    next();
});

// Helper para comparar senha
userSchema.methods.verifyPassword = async function (plain) {
    return bcrypt.compare(plain, this.senhaHash);
};

// Helper estático para buscar por CPF (normalizando)
userSchema.statics.findByCPF = function (cpf) {
    const onlyDigits = String(cpf).replace(/\D/g, '');
    return this.findOne({ cpf: onlyDigits });
};

const User = mongoose.model('User', userSchema);
module.exports = User;
