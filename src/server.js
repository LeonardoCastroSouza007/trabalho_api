// 1. Importações
const express = require('express');
require('express-async-errors');
const { sequelize } = require('./models');
const itemRoutes = require('./routes/itemRoutes');
const authRoutes = require('./routes/authroutes');
const categoryRoutes = require('./routes/categoryRoutes');
const errorHandler = require('./middleware/errorHandler');

// 2. Inicialização
const app = express();

// 3. Middlewares
app.use(express.json());

// 4. Rota de boas-vindas
app.get('/', (req, res) => {
    res.json({ message: '⛏️ Minecraft Inventory API Online!', version: '1.0.0' });
});

// 5. Rotas da API
app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/categories', categoryRoutes);

// 6. Error handler global (deve ser o último middleware)
app.use(errorHandler);

// 7. Exportar app para testes e iniciar servidor
const PORT = process.env.PORT || 3000;

// Só inicia o servidor se NÃO estiver em ambiente de teste
if (process.env.NODE_ENV !== 'test') {
    sequelize.sync().then(() => {
        app.listen(PORT, () => {
            console.log(`🚀 Server rodando em http://localhost:${PORT}`);
        });
    });
}

module.exports = app;
