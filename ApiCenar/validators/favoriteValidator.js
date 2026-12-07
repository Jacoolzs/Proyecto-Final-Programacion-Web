const { body, param, query } = require('express-validator');

const listFavoritesValidator = [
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
];

const createFavoriteValidator = [
  body('commerceId')
    .isMongoId()
    .withMessage('El id del comercio no es valido'),
];

const deleteFavoriteValidator = [
  param('commerceId')
    .isMongoId()
    .withMessage('El id del comercio no es valido'),
];

module.exports = {
  listFavoritesValidator,
  createFavoriteValidator,
  deleteFavoriteValidator,
};
