# MMORPGBrasil

> Fórum teste para aprofundamento (seguindo a aquitetura MVC), FRONT END DESENVOLVIDO POR IA

---

## Estrutura do Projeto

```
MMORPGBrasil/
├── backend/                  # API Node.js + Express + SQLite
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js   # Conexão SQLite + migrations automáticas
│   │   ├── controllers/      # Lógica de negócio (MVC)
│   │   │   ├── authController.js
│   │   │   ├── userController.js
│   │   │   ├── postController.js
│   │   │   ├── commentController.js
│   │   │   └── categoryController.js
│   │   ├── models/           # Acesso ao banco de dados
│   │   │   ├── User.js
│   │   │   ├── Post.js
│   │   │   ├── Comment.js
│   │   │   └── Category.js
│   │   ├── routes/           # Definição das rotas REST
│   │   │   ├── authRoutes.js
│   │   │   ├── userRoutes.js
│   │   │   ├── postRoutes.js
│   │   │   ├── commentRoutes.js
│   │   │   └── categoryRoutes.js
│   │   ├── middlewares/
│   │   │   ├── authMiddleware.js   # JWT (requireAuth / optionalAuth)
│   │   │   ├── uploadMiddleware.js # Multer (avatar + post media)
│   │   │   └── errorHandler.js
│   │   └── utils/
│   │       └── validators.js      # Regras express-validator
│   ├── uploads/
│   │   ├── avatars/
│   │   └── posts/
│   ├── .env                  
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js             # Entry point
│
└── frontend/                 # SPA Vanilla HTML/CSS/JS
    ├── assets/
    │   ├── css/
    │   │   ├── variables.css         # Design tokens
    │   │   ├── base.css              # Reset + globais
    │   │   ├── components/           # Componentes reutilizáveis
    │   │   └── pages/                # Estilos por página
    │   ├── js/                                                                  FRONT END DESENVOLVIDO PELO MEU MIGO CLAUDIO
    │   │   ├── config/api.js         # Fetch wrapper + base URL
    │   │   ├── services/             # Chamadas de API por domínio
    │   │   ├── components/           # Componentes UI (navbar, cards…)
    │   │   ├── pages/                # Lógica por página
    │   │   └── utils/                # helpers, storage, toast
    │   └── images/
    ├── pages/
    │   ├── forum.html
    │   ├── post.html
    │   ├── profile.html
    │   ├── login.html
    │   └── register.html
    └── index.html
```

---

## Pré-requisitos
- Node.js 18+
- npm 9+

## Segurança

| Camada | Mecanismo |
|---|---|
| Senhas | bcrypt (salt rounds: 12) |
| Autenticação | JWT (Bearer Token, 7d) |
| Headers HTTP | Helmet.js |
| CORS | Apenas `CLIENT_URL` autorizado |
| Uploads | Validação de MIME type + limite de tamanho |
| Inputs | express-validator em todas as rotas |
| SQL Injection | better-sqlite3 com prepared statements |

## Rotas da API REST

### Auth
| Método | Rota | Descrição |
|---|---|---|
| POST | `/api/auth/register` | Cadastro |
| POST | `/api/auth/login` | Login |
| GET  | `/api/auth/me` | Dados do usuário logado |

### Users
| Método | Rota | Descrição |
|---|---|---|
| GET  | `/api/users/:username` | Perfil público |
| GET  | `/api/users/:username/posts` | Posts do usuário |
| PUT  | `/api/users/profile` 🔒 | Atualizar perfil + avatar |
| PUT  | `/api/users/password` 🔒 | Alterar senha |

### Posts
| Método | Rota | Descrição |
|---|---|---|
| GET    | `/api/posts` | Listar posts (filtros: `category`, `search`, `page`) |
| GET    | `/api/posts/:id` | Post + comentários |
| POST   | `/api/posts` 🔒 | Criar post (multipart/form-data) |
| PUT    | `/api/posts/:id` 🔒 | Editar post |
| DELETE | `/api/posts/:id` 🔒 | Excluir post |
| POST   | `/api/posts/:id/like` 🔒 | Toggle curtida |

### Comments
| Método | Rota | Descrição |
|---|---|---|
| POST   | `/api/posts/:postId/comments`  | Novo comentário / resposta |
| PUT    | `/api/comments/:id`  | Editar comentário |
| DELETE | `/api/comments/:id`  | Excluir comentário |

### Categories
| Método | Rota | Descrição |
| GET | `/api/categories` | Listar todas |
| GET | `/api/categories/:slug` | Detalhes de uma |

 Requer `Authorization: Bearer <token>`


## Tecnologias

**Backend:** Node.js · Express · better-sqlite3 · JWT · bcryptjs · Multer · Helmet · express-validator

**Frontend:** HTML5 · CSS3 (custom properties) · Vanilla JS (ES2020) · Google Fonts (Cinzel + Inter)
