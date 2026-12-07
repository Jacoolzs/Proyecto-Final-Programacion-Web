const { body, param, query } = require('express-validator');

const createOrderValidator = [
  body('addressId')
    .isMongoId()
    .withMessage('El id de la direccion no es valido'),
  body('items')
    .isArray({ min: 1 })
    .withMessage('Debe enviar al menos un producto en el pedido'),
  body('items.*.productId')
    .isMongoId()
    .withMessage('El id del producto no es valido'),
  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('La cantidad debe ser un entero mayor a 0'),
];

const listOrdersValidator = [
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
  query('status')
    .optional()
    .isIn(['Pending', 'InProgress', 'Completed'])
    .withMessage('El estado debe ser Pending, InProgress o Completed'),
];

const orderIdValidator = [
  param('id')
    .isMongoId()
    .withMessage('El id del pedido no es valido'),
];

module.exports = {
  createOrderValidator,
  listOrdersValidator,
  orderIdValidator,
};
