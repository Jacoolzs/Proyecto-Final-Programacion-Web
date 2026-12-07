const { param, query } = require('express-validator');

const paginationQueryRules = [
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

const getCommerceTypesValidator = [...paginationQueryRules];

const getCommercesValidator = [
  ...paginationQueryRules,
  query('commerceTypeId')
    .optional()
    .isMongoId()
    .withMessage('El id del tipo de comercio no es valido'),
];

const getCatalogValidator = [
  param('commerceId')
    .isMongoId()
    .withMessage('El id del comercio no es valido'),
];

module.exports = {
  getCommerceTypesValidator,
  getCommercesValidator,
  getCatalogValidator,
};
