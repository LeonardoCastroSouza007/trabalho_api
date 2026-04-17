const jwt = require('jsonwebtoken');
const SECRET = "MINECRAFT_SECRET_KEY_2026";

module.exports = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ error: "Token não fornecido." });

    jwt.verify(token, SECRET, (err, decoded) => {
        if (err) return res.status(403).json({ error: "Token inválido." });
        req.userId = decoded.id;
        next();
    });
};