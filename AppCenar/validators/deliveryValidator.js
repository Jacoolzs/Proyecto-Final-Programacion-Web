const { body, param } = require('express-validator');

const profileValidator = [
  body('firstName')
    .trim()
    .notEmpty().withMessage('El nombre es requerido'),
  body('lastName')
    .trim()
    .notEmpty().withMessage('El apellido es requerido'),
  body('phone')
    .trim()
    .notEmpty().withMessage('El teléfono es requerido')
];

const mongoIdParam = (paramName = 'id') => [
  param(paramName)
    .isMongoId().withMessage('Identificador inválido')
];

module.exports = {
  profileValidator,
  mongoIdParam
};
