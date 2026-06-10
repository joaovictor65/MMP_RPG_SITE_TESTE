const { body } = require('express-validator');

const authValidators = {
  register: [
    body('username')
      .trim()
      .isLength({ min: 3, max: 20 })
      .withMessage('Usuário: entre 3 e 20 caracteres.')
      .matches(/^[a-zA-Z0-9_]+$/)
      .withMessage('Usuário: apenas letras, números e _.'),
    body('email')
      .isEmail().normalizeEmail()
      .withMessage('E-mail inválido.'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Senha: mínimo 8 caracteres.')
      .matches(/[A-Z]/).withMessage('Senha: mínimo 1 letra maiúscula.')
      .matches(/[0-9]/).withMessage('Senha: mínimo 1 número.'),
  ],
  login: [
    body('email').isEmail().normalizeEmail().withMessage('E-mail inválido.'),
    body('password').notEmpty().withMessage('Senha obrigatória.'),
  ],
};

const userValidators = {
  updateProfile: [
    body('username')
      .optional()
      .trim()
      .isLength({ min: 3, max: 20 }).withMessage('Usuário: entre 3 e 20 caracteres.')
      .matches(/^[a-zA-Z0-9_]+$/).withMessage('Usuário: apenas letras, números e _.'),
    body('bio')
      .optional()
      .trim()
      .isLength({ max: 300 }).withMessage('Bio: máximo 300 caracteres.'),
  ],
  changePassword: [
    body('current_password').notEmpty().withMessage('Senha atual obrigatória.'),
    body('new_password')
      .isLength({ min: 8 }).withMessage('Nova senha: mínimo 8 caracteres.')
      .matches(/[A-Z]/).withMessage('Nova senha: mínimo 1 maiúscula.')
      .matches(/[0-9]/).withMessage('Nova senha: mínimo 1 número.'),
  ],
};

const postValidators = {
  create: [
    body('category_id').notEmpty().withMessage('Categoria obrigatória.'),
    body('title')
      .trim()
      .isLength({ min: 5, max: 150 })
      .withMessage('Título: entre 5 e 150 caracteres.'),
    body('content')
      .trim()
      .isLength({ min: 10, max: 10000 })
      .withMessage('Conteúdo: entre 10 e 10.000 caracteres.'),
    body('youtube_url')
      .optional({ nullable: true, checkFalsy: true })
      .isURL().withMessage('URL do YouTube inválida.'),
  ],
  update: [
    body('title')
      .optional()
      .trim()
      .isLength({ min: 5, max: 150 }).withMessage('Título: entre 5 e 150 caracteres.'),
    body('content')
      .optional()
      .trim()
      .isLength({ min: 10, max: 10000 }).withMessage('Conteúdo: entre 10 e 10.000 caracteres.'),
  ],
};

const commentValidators = {
  create: [
    body('content')
      .trim()
      .isLength({ min: 1, max: 2000 })
      .withMessage('Comentário: entre 1 e 2.000 caracteres.'),
  ],
  update: [
    body('content')
      .trim()
      .isLength({ min: 1, max: 2000 })
      .withMessage('Comentário: entre 1 e 2.000 caracteres.'),
  ],
};

module.exports = { authValidators, userValidators, postValidators, commentValidators };
