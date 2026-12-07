const { body, param, query } = require('express-validator');

const listCategoriesValidator = [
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

const categoryIdValidator = [
  param('id')
    .isMongoId()
    .withMessage('El id de la categoria no es valido'),
];

const categoryBodyValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('El nombre de la categoria es requerido'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('La descripcion de la categoria es requerida'),
];

const updateCategoryValidator = [...categoryIdValidator, ...categoryBodyValidator];

module.exports = {
  listCategoriesValidator,
  categoryIdValidator,
  categoryBodyValidator,
  updateCategoryValidator,
};
