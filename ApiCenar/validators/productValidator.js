const { body, param, query } = require('express-validator');

const listProductsValidator = [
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
  query('categoryId')
    .optional()
    .isMongoId()
    .withMessage('El id de la categoria no es valido'),
];

const productIdValidator = [
  param('id')
    .isMongoId()
    .withMessage('El id del producto no es valido'),
];

const productBodyRules = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('El nombre del producto es requerido'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('La descripcion del producto es requerida'),
  body('price')
    .isFloat({ gt: 0 })
    .withMessage('El precio debe ser un numero mayor a 0'),
  body('categoryId')
    .isMongoId()
    .withMessage('El id de la categoria no es valido'),
];

const createProductValidator = [
  ...productBodyRules,
  body('image').custom((value, { req }) => {
    if (!req.file) {
      throw new Error('La imagen del producto es requerida');
    }
    return true;
  }),
];

const updateProductValidator = [...productIdValidator, ...productBodyRules];

module.exports = {
  listProductsValidator,
  productIdValidator,
  createProductValidator,
  updateProductValidator,
};
