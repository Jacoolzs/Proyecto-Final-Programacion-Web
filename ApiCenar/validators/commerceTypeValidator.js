const { body, param, query } = require('express-validator');

const listCommerceTypesValidator = [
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

const commerceTypeIdValidator = [
  param('id')
    .isMongoId()
    .withMessage('El id del tipo de comercio no es valido'),
];

const createCommerceTypeValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('El nombre es requerido'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive debe ser un valor booleano'),
  body('icon').custom((value, { req }) => {
    if (!req.file) {
      throw new Error('El icono es requerido');
    }
    return true;
  }),
];

const updateCommerceTypeValidator = [
  ...commerceTypeIdValidator,
  body('name')
    .trim()
    .notEmpty()
    .withMessage('El nombre es requerido'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive debe ser un valor booleano'),
];

module.exports = {
  listCommerceTypesValidator,
  commerceTypeIdValidator,
  createCommerceTypeValidator,
  updateCommerceTypeValidator,
};
