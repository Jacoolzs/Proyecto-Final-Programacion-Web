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

const addressValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('El nombre de la dirección es requerido'),
  body('description')
    .trim()
    .notEmpty().withMessage('La descripción de la dirección es requerida')
];

const orderValidator = [
  body('addressId')
    .notEmpty().withMessage('Debe seleccionar una dirección')
    .isMongoId().withMessage('La dirección seleccionada no es válida')
];

const mongoIdParam = (paramName = 'id') => [
  param(paramName)
    .isMongoId().withMessage('Identificador inválido')
];

module.exports = {
  profileValidator,
  addressValidator,
  orderValidator,
  mongoIdParam
};
