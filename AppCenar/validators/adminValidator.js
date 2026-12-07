const { body, param } = require('express-validator');

const configValidator = [
  body('itbis')
    .trim()
    .notEmpty().withMessage('El ITBIS es requerido')
    .isFloat({ min: 0, max: 100 }).withMessage('El ITBIS debe ser un número entre 0 y 100')
];

const adminValidator = [
  body('firstName')
    .trim()
    .notEmpty().withMessage('El nombre es requerido'),
  body('lastName')
    .trim()
    .notEmpty().withMessage('El apellido es requerido'),
  body('cedula')
    .trim()
    .notEmpty().withMessage('La cédula es requerida'),
  body('email')
    .trim()
    .notEmpty().withMessage('El correo es requerido')
    .isEmail().withMessage('Debe ingresar un correo válido'),
  body('userName')
    .trim()
    .notEmpty().withMessage('El nombre de usuario es requerido'),
  body('password')
    .notEmpty().withMessage('La contraseña es requerida')
    .isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
  body('confirmPassword')
    .notEmpty().withMessage('Debe confirmar la contraseña')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Las contraseñas no coinciden');
      }
      return true;
    })
];

const createCommerceTypeValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('El nombre es requerido'),
  body('description')
    .trim()
    .notEmpty().withMessage('La descripción es requerida'),
  body('icon').custom((value, { req }) => {
    if (!req.file) {
      throw new Error('El ícono es requerido');
    }
    return true;
  })
];

const editCommerceTypeValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('El nombre es requerido'),
  body('description')
    .trim()
    .notEmpty().withMessage('La descripción es requerida')
];

const mongoIdParam = (paramName = 'id') => [
  param(paramName)
    .isMongoId().withMessage('Identificador inválido')
];

module.exports = {
  configValidator,
  adminValidator,
  createCommerceTypeValidator,
  editCommerceTypeValidator,
  mongoIdParam
};
