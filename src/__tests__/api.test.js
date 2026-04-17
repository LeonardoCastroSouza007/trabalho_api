const request = require('supertest');
const app = require('../server');
const { sequelize, User, Category, Item } = require('../models');
const bcrypt = require('bcryptjs');

let token = '';
let categoryId = null;
let itemId = null;

// Setup: cria banco limpo antes dos testes
beforeAll(async () => {
    await sequelize.sync({ force: true });

    // Criar usuário de teste
    const hashedPassword = await bcrypt.hash('testpass', 10);
    await User.create({ username: 'TestUser', password: hashedPassword });

    // Criar categoria de teste
    const cat = await Category.create({ name: 'TestCategory' });
    categoryId = cat.id;

    // Criar item de teste
    const item = await Item.create({
        name: 'Test Sword',
        rarity: 'Rare',
        type: 'Weapon',
        stackable: false,
        categoryId: categoryId
    });
    itemId = item.id;
});

afterAll(async () => {
    await sequelize.close();
});

// ==================== AUTH ====================
describe('POST /api/auth/register', () => {
    it('deve registrar um novo usuário', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send({ username: 'NovoUser', password: 'senha123' });
        expect(res.statusCode).toBe(201);
        expect(res.body.message).toBeDefined();
    });

    it('deve rejeitar registro sem dados', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send({});
        expect(res.statusCode).toBe(400);
    });

    it('deve rejeitar username duplicado', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send({ username: 'TestUser', password: 'outrasenha' });
        expect(res.statusCode).toBe(400);
    });
});

describe('POST /api/auth/login', () => {
    it('deve fazer login e retornar token JWT', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({ username: 'TestUser', password: 'testpass' });
        expect(res.statusCode).toBe(200);
        expect(res.body.token).toBeDefined();
        token = res.body.token; // Salva para os próximos testes
    });

    it('deve rejeitar credenciais inválidas', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({ username: 'TestUser', password: 'senhaerrada' });
        expect(res.statusCode).toBe(401);
    });

    it('deve rejeitar login sem dados', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({});
        expect(res.statusCode).toBe(400);
    });
});

// ==================== ITEMS - LEITURA ====================
describe('GET /api/items', () => {
    it('deve listar itens com paginação', async () => {
        const res = await request(app).get('/api/items');
        expect(res.statusCode).toBe(200);
        expect(res.body.total).toBeDefined();
        expect(res.body.data).toBeInstanceOf(Array);
        expect(res.body.page).toBeDefined();
        expect(res.body.totalPages).toBeDefined();
    });

    it('deve filtrar por rarity', async () => {
        const res = await request(app).get('/api/items?rarity=Rare');
        expect(res.statusCode).toBe(200);
        res.body.data.forEach(item => {
            expect(item.rarity).toBe('Rare');
        });
    });

    it('deve filtrar por nome', async () => {
        const res = await request(app).get('/api/items?name=Sword');
        expect(res.statusCode).toBe(200);
        res.body.data.forEach(item => {
            expect(item.name.toLowerCase()).toContain('sword');
        });
    });

    it('deve paginar corretamente', async () => {
        const res = await request(app).get('/api/items?page=1&limit=2');
        expect(res.statusCode).toBe(200);
        expect(res.body.data.length).toBeLessThanOrEqual(2);
    });

    it('deve ordenar por nome', async () => {
        const res = await request(app).get('/api/items?sort=name&order=ASC');
        expect(res.statusCode).toBe(200);
    });
});

describe('GET /api/items/:id', () => {
    it('deve retornar um item por ID', async () => {
        const res = await request(app).get(`/api/items/${itemId}`);
        expect(res.statusCode).toBe(200);
        expect(res.body.name).toBe('Test Sword');
        expect(res.body.Category).toBeDefined(); // JOIN
    });

    it('deve retornar 404 para ID inexistente', async () => {
        const res = await request(app).get('/api/items/9999');
        expect(res.statusCode).toBe(404);
    });
});

// ==================== ITEMS - ESCRITA (com auth) ====================
describe('POST /api/items', () => {
    it('deve rejeitar sem token', async () => {
        const res = await request(app)
            .post('/api/items')
            .send({ name: 'Iron Helmet', rarity: 'Common', type: 'Armor', stackable: false, categoryId });
        expect(res.statusCode).toBe(401);
    });

    it('deve criar item com token válido', async () => {
        const res = await request(app)
            .post('/api/items')
            .set('Authorization', `Bearer ${token}`)
            .send({ name: 'Iron Helmet', rarity: 'Common', type: 'Armor', stackable: false, categoryId });
        expect(res.statusCode).toBe(201);
        expect(res.body.name).toBe('Iron Helmet');
    });

    it('deve rejeitar item com dados inválidos', async () => {
        const res = await request(app)
            .post('/api/items')
            .set('Authorization', `Bearer ${token}`)
            .send({ name: 'AB' }); // nome muito curto, faltam campos
        expect(res.statusCode).toBe(400);
    });
});

describe('PUT /api/items/:id', () => {
    it('deve atualizar um item', async () => {
        const res = await request(app)
            .put(`/api/items/${itemId}`)
            .set('Authorization', `Bearer ${token}`)
            .send({ name: 'Diamond Sword Updated', rarity: 'Legendary', type: 'Weapon', stackable: false, categoryId });
        expect(res.statusCode).toBe(200);
        expect(res.body.name).toBe('Diamond Sword Updated');
    });

    it('deve retornar 404 para item inexistente', async () => {
        const res = await request(app)
            .put('/api/items/9999')
            .set('Authorization', `Bearer ${token}`)
            .send({ name: 'Ghost Item', rarity: 'Common', type: 'Block', stackable: true, categoryId });
        expect(res.statusCode).toBe(404);
    });
});

describe('DELETE /api/items/:id', () => {
    it('deve deletar um item', async () => {
        // Cria um item para deletar
        const createRes = await request(app)
            .post('/api/items')
            .set('Authorization', `Bearer ${token}`)
            .send({ name: 'Item Para Deletar', rarity: 'Common', type: 'Block', stackable: true, categoryId });
        const deleteId = createRes.body.id;

        const res = await request(app)
            .delete(`/api/items/${deleteId}`)
            .set('Authorization', `Bearer ${token}`);
        expect(res.statusCode).toBe(204);
    });

    it('deve retornar 404 para item inexistente', async () => {
        const res = await request(app)
            .delete('/api/items/9999')
            .set('Authorization', `Bearer ${token}`);
        expect(res.statusCode).toBe(404);
    });
});

// ==================== CATEGORIES ====================
describe('GET /api/categories', () => {
    it('deve listar categorias com itens', async () => {
        const res = await request(app).get('/api/categories');
        expect(res.statusCode).toBe(200);
        expect(res.body).toBeInstanceOf(Array);
        expect(res.body[0].Items).toBeDefined(); // JOIN
    });
});

describe('GET /api/categories/:id', () => {
    it('deve retornar categoria por ID', async () => {
        const res = await request(app).get(`/api/categories/${categoryId}`);
        expect(res.statusCode).toBe(200);
        expect(res.body.name).toBe('TestCategory');
    });

    it('deve retornar 404 para categoria inexistente', async () => {
        const res = await request(app).get('/api/categories/9999');
        expect(res.statusCode).toBe(404);
    });
});

describe('POST /api/categories', () => {
    it('deve criar categoria com token', async () => {
        const res = await request(app)
            .post('/api/categories')
            .set('Authorization', `Bearer ${token}`)
            .send({ name: 'NovaCategoria' });
        expect(res.statusCode).toBe(201);
    });

    it('deve rejeitar sem token', async () => {
        const res = await request(app)
            .post('/api/categories')
            .send({ name: 'SemAuth' });
        expect(res.statusCode).toBe(401);
    });

    it('deve rejeitar nome curto', async () => {
        const res = await request(app)
            .post('/api/categories')
            .set('Authorization', `Bearer ${token}`)
            .send({ name: 'A' });
        expect(res.statusCode).toBe(400);
    });
});

describe('PUT /api/categories/:id', () => {
    it('deve atualizar categoria', async () => {
        const res = await request(app)
            .put(`/api/categories/${categoryId}`)
            .set('Authorization', `Bearer ${token}`)
            .send({ name: 'CategoriaAtualizada' });
        expect(res.statusCode).toBe(200);
        expect(res.body.name).toBe('CategoriaAtualizada');
    });
});

describe('DELETE /api/categories/:id', () => {
    it('deve deletar categoria', async () => {
        const createRes = await request(app)
            .post('/api/categories')
            .set('Authorization', `Bearer ${token}`)
            .send({ name: 'ParaDeletar' });
        const deleteId = createRes.body.id;

        const res = await request(app)
            .delete(`/api/categories/${deleteId}`)
            .set('Authorization', `Bearer ${token}`);
        expect(res.statusCode).toBe(204);
    });
});
