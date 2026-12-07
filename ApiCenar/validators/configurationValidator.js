const { body, param, query } = require('express-validator');

const listConfigurationsValidator = [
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

const configurationKeyValidator = [
  param('key')
    .trim()
    .notEmpty()
    .withMessage('La clave de configuracion es requerida'),
];

const updateConfigurationValidator = [
  ...configurationKeyValidator,
  body('value')
    .notEmpty()
    .withMessage('El valor de configuracion es requerido'),
  body('key').optional().trim(),
];

module.exports = {
  listConfigurationsValidator,
  configurationKeyValidator,
  updateConfigurationValidator,
};
