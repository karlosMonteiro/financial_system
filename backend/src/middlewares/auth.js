const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'A9F3K7P2X6M1Q8R4T5Z0B7C2D9E6H3';

/**
 * Autentica via header Authorization: Bearer <token>
 * Anexa em req.user os campos: { uid, id, nome }
 */
function requireAuth(req, res, next) {
    const auth = req.headers.authorization || '';
    const [, token] = auth.split(' ');

    if (!token) {
        return res.status(401).json({ error: 'Token não informado' });
    }

    try {
        const payload = jwt.verify(token, JWT_SECRET);
        req.user = {
            uid: payload.uid,
            id: payload.id,
            nome: payload.nome,
        };
        return next();
    } catch (_err) {
        return res.status(401).json({ error: 'Token inválido ou expirado' });
    }
}

module.exports = { requireAuth };
