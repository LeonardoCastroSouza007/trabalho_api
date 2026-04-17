const { sequelize, Category, Item, User } = require('./models');
const bcrypt = require('bcryptjs');

async function seed() {
    await sequelize.sync({ force: true });

    // Criar usuário de teste
    const hashedPassword = await bcrypt.hash('minecraft123', 10);
    await User.create({ username: 'Steve', password: hashedPassword });
    console.log('👤 Usuário de teste criado: Steve / minecraft123');

    // Criar categorias reais do Minecraft
    const blocos = await Category.create({ name: 'Blocos' });
    const ferramentas = await Category.create({ name: 'Ferramentas' });
    const armas = await Category.create({ name: 'Armas' });
    const comidas = await Category.create({ name: 'Comidas' });
    const materiais = await Category.create({ name: 'Materiais' });

    // Criar 25 itens reais do Minecraft
    const items = [
        // Blocos (5)
        { name: 'Diamond Block', rarity: 'Rare', type: 'Block', stackable: true, categoryId: blocos.id },
        { name: 'Obsidian', rarity: 'Uncommon', type: 'Block', stackable: true, categoryId: blocos.id },
        { name: 'Bedrock', rarity: 'Epic', type: 'Block', stackable: true, categoryId: blocos.id },
        { name: 'Grass Block', rarity: 'Common', type: 'Block', stackable: true, categoryId: blocos.id },
        { name: 'Netherrack', rarity: 'Common', type: 'Block', stackable: true, categoryId: blocos.id },

        // Ferramentas (5)
        { name: 'Diamond Pickaxe', rarity: 'Rare', type: 'Tool', stackable: false, categoryId: ferramentas.id },
        { name: 'Iron Pickaxe', rarity: 'Uncommon', type: 'Tool', stackable: false, categoryId: ferramentas.id },
        { name: 'Netherite Pickaxe', rarity: 'Epic', type: 'Tool', stackable: false, categoryId: ferramentas.id },
        { name: 'Wooden Shovel', rarity: 'Common', type: 'Tool', stackable: false, categoryId: ferramentas.id },
        { name: 'Fishing Rod', rarity: 'Common', type: 'Tool', stackable: false, categoryId: ferramentas.id },

        // Armas (5)
        { name: 'Diamond Sword', rarity: 'Rare', type: 'Weapon', stackable: false, categoryId: armas.id },
        { name: 'Netherite Sword', rarity: 'Epic', type: 'Weapon', stackable: false, categoryId: armas.id },
        { name: 'Bow', rarity: 'Uncommon', type: 'Weapon', stackable: false, categoryId: armas.id },
        { name: 'Crossbow', rarity: 'Uncommon', type: 'Weapon', stackable: false, categoryId: armas.id },
        { name: 'Trident', rarity: 'Legendary', type: 'Weapon', stackable: false, categoryId: armas.id },

        // Comidas (5)
        { name: 'Golden Apple', rarity: 'Rare', type: 'Food', stackable: true, categoryId: comidas.id },
        { name: 'Enchanted Golden Apple', rarity: 'Legendary', type: 'Food', stackable: true, categoryId: comidas.id },
        { name: 'Cooked Steak', rarity: 'Common', type: 'Food', stackable: true, categoryId: comidas.id },
        { name: 'Bread', rarity: 'Common', type: 'Food', stackable: true, categoryId: comidas.id },
        { name: 'Chorus Fruit', rarity: 'Uncommon', type: 'Food', stackable: true, categoryId: comidas.id },

        // Materiais (5)
        { name: 'Diamond', rarity: 'Rare', type: 'Material', stackable: true, categoryId: materiais.id },
        { name: 'Netherite Ingot', rarity: 'Epic', type: 'Material', stackable: true, categoryId: materiais.id },
        { name: 'Emerald', rarity: 'Rare', type: 'Material', stackable: true, categoryId: materiais.id },
        { name: 'Ender Pearl', rarity: 'Uncommon', type: 'Material', stackable: true, categoryId: materiais.id },
        { name: 'Nether Star', rarity: 'Legendary', type: 'Material', stackable: true, categoryId: materiais.id },
    ];

    await Item.bulkCreate(items);
    console.log(`✅ Banco populado com ${items.length} itens do Minecraft em 5 categorias!`);
    process.exit();
}

seed();