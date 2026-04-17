# ⛏️ Minecraft Inventory API

API RESTful para gerenciamento de itens e categorias do universo Minecraft, com autenticação JWT, CRUD completo, filtros, paginação, ordenação e relacionamentos.

## 📋 Tecnologias Utilizadas

| Tecnologia | Uso |
|---|---|
| Node.js + Express | Framework do servidor |
| SQLite + Sequelize | Banco de dados e ORM |
| JWT (jsonwebtoken) | Autenticação por token |
| bcryptjs | Hash de senhas |
| Joi | Validação de dados |
| Jest + Supertest | Testes automatizados |

## 🚀 Instalação e Execução

```bash
# 1. Clonar o repositório
git clone https://github.com/seu-usuario/Api-Rest-Minecraft.git
cd Api-Rest-Minecraft

# 2. Instalar dependências
npm install

# 3. Popular o banco com 25 itens reais do Minecraft
npm run seed

# 4. Iniciar o servidor
npm start
```

O servidor estará disponível em: `http://localhost:3000`

> **Usuário de teste criado pelo seed:** `Steve` / `minecraft123`

## 🔐 Autenticação (JWT)

As rotas de escrita (POST, PUT, DELETE) exigem autenticação via token JWT.

**Fluxo:**
1. Registrar um usuário em `POST /api/auth/register`
2. Fazer login em `POST /api/auth/login` → recebe o `token`
3. Enviar o token no header: `Authorization: Bearer <token>`

## 📖 Endpoints

### Auth

| Método | Rota | Descrição | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Registrar novo usuário | ❌ |
| POST | `/api/auth/login` | Login (retorna token JWT) | ❌ |

**Exemplo - Register:**
```json
POST /api/auth/register
{
    "username": "Alex",
    "password": "minhasenha123"
}
```

**Exemplo - Login:**
```json
POST /api/auth/login
{
    "username": "Steve",
    "password": "minecraft123"
}
// Resposta: { "token": "eyJhbGciOiJIUzI1NiIs..." }
```

---

### Items

| Método | Rota | Descrição | Auth |
|---|---|---|---|
| GET | `/api/items` | Listar todos os itens (com paginação) | ❌ |
| GET | `/api/items/:id` | Buscar item por ID (com categoria) | ❌ |
| POST | `/api/items` | Criar novo item | ✅ |
| PUT | `/api/items/:id` | Atualizar item | ✅ |
| DELETE | `/api/items/:id` | Deletar item | ✅ |

**Exemplo - Criar Item:**
```json
POST /api/items
Authorization: Bearer <token>
{
    "name": "Dragon Egg",
    "rarity": "Legendary",
    "type": "Block",
    "stackable": false,
    "categoryId": 1
}
```

#### 🔍 Filtros, Paginação e Ordenação

| Parâmetro | Descrição | Exemplo |
|---|---|---|
| `page` | Página atual (padrão: 1) | `?page=2` |
| `limit` | Itens por página (padrão: 10) | `?limit=5` |
| `rarity` | Filtrar por raridade | `?rarity=Rare` |
| `name` | Buscar por nome (parcial) | `?name=Diamond` |
| `sort` | Campo para ordenar (padrão: name) | `?sort=rarity` |
| `order` | Direção da ordenação | `?order=DESC` |

**Exemplos de filtros:**
```
GET /api/items?rarity=Legendary
GET /api/items?name=Sword
GET /api/items?page=1&limit=5&sort=name&order=ASC
GET /api/items?rarity=Rare&name=Diamond
```

---

### Categories

| Método | Rota | Descrição | Auth |
|---|---|---|---|
| GET | `/api/categories` | Listar categorias (com itens) | ❌ |
| GET | `/api/categories/:id` | Buscar categoria por ID | ❌ |
| POST | `/api/categories` | Criar categoria | ✅ |
| PUT | `/api/categories/:id` | Atualizar categoria | ✅ |
| DELETE | `/api/categories/:id` | Deletar categoria | ✅ |

**Exemplo - Criar Categoria:**
```json
POST /api/categories
Authorization: Bearer <token>
{
    "name": "Armaduras"
}
```

## 🔗 Relacionamentos

- **Category** `1:N` **Item** — Uma categoria possui muitos itens
- Os GETs retornam os dados com JOIN automático (include)

## ✅ Validações

| Campo | Regra |
|---|---|
| `name` (Item) | String, 3-30 caracteres, obrigatório |
| `rarity` | Apenas: Common, Uncommon, Rare, Epic, Legendary |
| `type` | String, obrigatório |
| `stackable` | Boolean, obrigatório |
| `categoryId` | Integer, obrigatório |
| `username` | String, único, obrigatório |
| `password` | String, obrigatório |
| `name` (Category) | String, mínimo 2 caracteres |

## 📊 Status Codes

| Código | Significado |
|---|---|
| `200` | Sucesso |
| `201` | Criado com sucesso |
| `204` | Deletado com sucesso |
| `400` | Dados inválidos / Validação falhou |
| `401` | Token não fornecido |
| `403` | Token inválido |
| `404` | Recurso não encontrado |
| `500` | Erro interno do servidor |

## 🧪 Testes Automatizados

```bash
npm test
```

Os testes cobrem:
- Registro e login de usuários
- CRUD completo de Items e Categories
- Validações (dados inválidos, campos obrigatórios)
- Autenticação (rotas protegidas, token inválido)
- Filtros, paginação e ordenação
- Relacionamentos (JOINs)

## 📁 Estrutura do Projeto

```
Api-Rest-Minecraft/
├── src/
│   ├── __tests__/
│   │   └── api.test.js          # Testes automatizados
│   ├── config/
│   │   └── database.js          # Configuração SQLite
│   ├── controllers/
│   │   ├── authController.js    # Register e Login
│   │   ├── categoryController.js # CRUD Categories
│   │   └── itemController.js    # CRUD Items
│   ├── middleware/
│   │   ├── authMiddleware.js    # Verificação JWT
│   │   ├── errorHandler.js      # Handler de erros global
│   │   └── validator.js         # Validação com Joi
│   ├── models/
│   │   └── index.js             # Modelos Sequelize
│   ├── routes/
│   │   ├── authroutes.js        # Rotas de auth
│   │   ├── categoryRoutes.js    # Rotas de categorias
│   │   └── itemRoutes.js        # Rotas de itens
│   ├── seed.js                  # Script para popular o banco
│   └── server.js                # Servidor Express
├── postman_collection.json      # Collection Postman
├── package.json
└── README.md
```

## 📬 Collection Postman

Importe o arquivo `postman_collection.json` no Postman:
1. Abra o Postman
2. Clique em **Import**
3. Selecione o arquivo `postman_collection.json`
4. Execute primeiro o **Login** para obter o token automaticamente

## 🌐 Deploy

A API está preparada para deploy no Render/Railway:
- Usa `process.env.PORT` para a porta
- Banco SQLite embarcado (sem configuração externa)
- Script de start: `npm start`