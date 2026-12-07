const { body, param } = require('express-validator');

const commerceProfileValidator = [
  body('openingTime')
    .trim()
    .notEmpty().withMessage('La hora de apertura es requerida'),
  body('closingTime')
    .trim()
    .notEmpty().withMessage('La hora de cierre es requerida'),
  body('phone')
    .trim()
    .notEmpty().withMessage('El teléfono es requerido'),
  body('email')
    .trim()
    .notEmpty().withMessage('El correo es requerido')
    .isEmail().withMessage('Debe ingresar un correo válido')
];

const categoryValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('El nombre de la categoría es requerido'),
  body('description')
    .trim()
    .notEmpty().withMessage('La descripción de la categoría es requerida')
];

const createProductValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('El nombre del producto es requerido'),
  body('description')
    .trim()
    .notEmpty().withMessage('La descripción del producto es requerida'),
  body('price')
    .notEmpty().withMessage('El precio es requerido')
    .isFloat({ min: 0 }).withMessage('El precio debe ser un número válido mayor o igual a 0'),
  body('category')
    .notEmpty().withMessage('La categoría es requerida')
    .isMongoId().withMessage('La categoría seleccionada no es válida'),
  body('image').custom((value, { req }) => {
    if (!req.file) {
      throw new Error('La foto del producto es requerida');
    }
    return true;
  })
];

const updateProductValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('El nombre del producto es requerido'),
  body('description')
    .trim()
    .notEmpty().withMessage('La descripción del producto es requerida'),
  body('price')
    .notEmpty().withMessage('El precio es requerido')
    .isFloat({ min: 0 }).withMessage('El precio debe ser un número válido mayor o igual a 0'),
  body('category')
    .notEmpty().withMessage('La categoría es requerida')
    .isMongoId().withMessage('La categoría seleccionada no es válida')
];

const mongoIdParam = (paramName = 'id') => [
  param(paramName)
    .isMongoId().withMessage('Identificador inválido')
];

module.exports = {
  commerceProfileValidator,
  categoryValidator,
  createProductValidator,
  updateProductValidator,
  mongoIdParam
};
