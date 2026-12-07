const { body, param, query } = require('express-validator');

const listAddressesValidator = [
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
];

const addressIdValidator = [
  param('id')
    .isMongoId()
    .withMessage('El id de la direccion no es valido'),
];

const addressBodyValidator = [
  body('label')
    .trim()
    .notEmpty()
    .withMessage('La etiqueta es requerida'),
  body('street')
    .trim()
    .notEmpty()
    .withMessage('La calle es requerida'),
  body('sector')
    .trim()
    .notEmpty()
    .withMessage('El sector es requerido'),
  body('city')
    .trim()
    .notEmpty()
    .withMessage('La ciudad es requerida'),
  body('reference')
    .trim()
    .notEmpty()
    .withMessage('La referencia es requerida'),
];

const updateAddressValidator = [...addressIdValidator, ...addressBodyValidator];

module.exports = {
  listAddressesValidator,
  addressIdValidator,
  addressBodyValidator,
  updateAddressValidator,
};
