const { body, param, query } = require('express-validator');

const listUsersValidator = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('La pagina debe ser un entero mayor o igual a 1'),
  query('pageSize')
    .optional()
    .isInt({ min: 1 })
    .withMessage('El tamano de pagina debe ser un entero mayor o igual a 1'),
  query('sortDirection')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('La direccion de ordenamiento debe ser asc o desc'),
  query('search').optional().trim(),
  query('isActive')
    .optional()
    .isIn(['true', 'false'])
    .withMessage('El filtro isActive debe ser true o false'),
];

const createAdminValidator = [
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('El nombre es requerido'),
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('El apellido es requerido'),
  body('userName')
    .trim()
    .notEmpty()
    .withMessage('El nombre de usuario es requerido'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('El correo no es valido'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('La contrasena debe tener al menos 6 caracteres'),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.password) {
      throw new Error('Las contrasenas no coinciden');
    }
    return true;
  }),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('El telefono es requerido'),
];

const updateAdminValidator = [
  param('id')
    .isMongoId()
    .withMessage('El id del usuario no es valido'),
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('El nombre es requerido'),
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('El apellido es requerido'),
  body('userName')
    .trim()
    .notEmpty()
    .withMessage('El nombre de usuario es requerido'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('El correo no es valido'),
  body('password')
    .optional({ values: 'falsy' })
    .isLength({ min: 6 })
    .withMessage('La contrasena debe tener al menos 6 caracteres'),
  body('confirmPassword').custom((value, { req }) => {
    if (req.body.password && value !== req.body.password) {
      throw new Error('Las contrasenas no coinciden');
    }
    return true;
  }),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('El telefono es requerido'),
];

const updateUserStatusValidator = [
  param('id')
    .isMongoId()
    .withMessage('El id del usuario no es valido'),
  body('isActive')
    .isBoolean({ strict: true })
    .withMessage('isActive debe ser un valor booleano'),
];

module.exports = {
  listUsersValidator,
  createAdminValidator,
  updateAdminValidator,
  updateUserStatusValidator,
};
