const mongoose = require('mongoose');

/**
 * Usado para gerar IDs numéricos sequenciais começando em 0.
 * A cada coleção/entidade teremos um "sequenceName" (ex.: "users").
 * Mantemos o valor atual em `seq`. Inicialmente `seq = -1` para que o primeiro next => 0.
 */
const counterSchema = new mongoose.Schema(
    {
        _id: { type: String, required: true }, // sequenceName (ex.: 'users')
        seq: { type: Number, required: true, default: -1 },
    },
    { collection: 'counters' }
);

/**
 * Retorna o próximo valor da sequência para o nome informado.
 * Ex.: const id = await getNextSequence('users'); // 0, depois 1, 2, ...
 */
counterSchema.statics.getNextSequence = async function (sequenceName) {
    const updated = await this.findOneAndUpdate(
        { _id: sequenceName },
        { $inc: { seq: 1 } },
        { new: true, upsert: true }
    ).lean();

    return updated.seq;
};

const Counter = mongoose.model('Counter', counterSchema);

module.exports = Counter;
