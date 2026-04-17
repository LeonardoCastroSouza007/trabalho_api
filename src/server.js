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

// Função para popular o banco se estiver vazio
async function autoSeed() {
    const { User, Category, Item } = require('./models');
    const bcrypt = require('bcryptjs');

    const count = await Item.count();
    if (count > 0) return; // Banco já populado

    console.log('📦 Banco vazio detectado, executando seed automático...');

    const hashedPassword = await bcrypt.hash('minecraft123', 10);
    await User.create({ username: 'Steve', password: hashedPassword });

    const blocos = await Category.create({ name: 'Blocos' });
    const ferramentas = await Category.create({ name: 'Ferramentas' });
    const armas = await Category.create({ name: 'Armas' });
    const comidas = await Category.create({ name: 'Comidas' });
    const materiais = await Category.create({ name: 'Materiais' });

    await Item.bulkCreate([
        { name: 'Diamond Block', rarity: 'Rare', type: 'Block', stackable: true, categoryId: blocos.id },
        { name: 'Obsidian', rarity: 'Uncommon', type: 'Block', stackable: true, categoryId: blocos.id },
        { name: 'Bedrock', rarity: 'Epic', type: 'Block', stackable: true, categoryId: blocos.id },
        { name: 'Grass Block', rarity: 'Common', type: 'Block', stackable: true, categoryId: blocos.id },
        { name: 'Netherrack', rarity: 'Common', type: 'Block', stackable: true, categoryId: blocos.id },
        { name: 'Diamond Pickaxe', rarity: 'Rare', type: 'Tool', stackable: false, categoryId: ferramentas.id },
        { name: 'Iron Pickaxe', rarity: 'Uncommon', type: 'Tool', stackable: false, categoryId: ferramentas.id },
        { name: 'Netherite Pickaxe', rarity: 'Epic', type: 'Tool', stackable: false, categoryId: ferramentas.id },
        { name: 'Wooden Shovel', rarity: 'Common', type: 'Tool', stackable: false, categoryId: ferramentas.id },
        { name: 'Fishing Rod', rarity: 'Common', type: 'Tool', stackable: false, categoryId: ferramentas.id },
        { name: 'Diamond Sword', rarity: 'Rare', type: 'Weapon', stackable: false, categoryId: armas.id },
        { name: 'Netherite Sword', rarity: 'Epic', type: 'Weapon', stackable: false, categoryId: armas.id },
        { name: 'Bow', rarity: 'Uncommon', type: 'Weapon', stackable: false, categoryId: armas.id },
        { name: 'Crossbow', rarity: 'Uncommon', type: 'Weapon', stackable: false, categoryId: armas.id },
        { name: 'Trident', rarity: 'Legendary', type: 'Weapon', stackable: false, categoryId: armas.id },
        { name: 'Golden Apple', rarity: 'Rare', type: 'Food', stackable: true, categoryId: comidas.id },
        { name: 'Enchanted Golden Apple', rarity: 'Legendary', type: 'Food', stackable: true, categoryId: comidas.id },
        { name: 'Cooked Steak', rarity: 'Common', type: 'Food', stackable: true, categoryId: comidas.id },
        { name: 'Bread', rarity: 'Common', type: 'Food', stackable: true, categoryId: comidas.id },
        { name: 'Chorus Fruit', rarity: 'Uncommon', type: 'Food', stackable: true, categoryId: comidas.id },
        { name: 'Diamond', rarity: 'Rare', type: 'Material', stackable: true, categoryId: materiais.id },
        { name: 'Netherite Ingot', rarity: 'Epic', type: 'Material', stackable: true, categoryId: materiais.id },
        { name: 'Emerald', rarity: 'Rare', type: 'Material', stackable: true, categoryId: materiais.id },
        { name: 'Ender Pearl', rarity: 'Uncommon', type: 'Material', stackable: true, categoryId: materiais.id },
        { name: 'Nether Star', rarity: 'Legendary', type: 'Material', stackable: true, categoryId: materiais.id },
    ]);

    console.log('✅ Seed automático concluído! 25 itens criados.');
}

// Só inicia o servidor se NÃO estiver em ambiente de teste
if (process.env.NODE_ENV !== 'test') {
    sequelize.sync().then(async () => {
        await autoSeed();
        app.listen(PORT, () => {
            console.log(`🚀 Server rodando em http://localhost:${PORT}`);
        });
    });
}

module.exports = app;
