const express = require('express');
const router = express.Router();

const { verifyToken, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const orderController = require('../controllers/orderController');
const {
  createOrderValidator,
  listOrdersValidator,
  orderIdValidator,
} = require('../validators/orderValidator');

/**
 * @swagger
 * /api/orders/my-orders:
 *   get:
 *     tags: [Orders]
 *     summary: Listar pedidos del cliente autenticado
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [Pending, InProgress, Completed]
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt, total, status]
 *       - in: query
 *         name: sortDirection
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *     responses:
 *       200:
 *         description: Listado paginado de pedidos del cliente
 *       400:
 *         description: Parametros invalidos
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 */
router.get(
  '/my-orders',
  verifyToken,
  authorize('Client'),
  listOrdersValidator,
  validate,
  orderController.getMyOrders
);

/**
 * @swagger
 * /api/orders/my-orders/{id}:
 *   get:
 *     tags: [Orders]
 *     summary: Obtener detalle de un pedido del cliente
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Detalle del pedido
 *       400:
 *         description: Id invalido
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 *       404:
 *         description: Pedido no encontrado
 */
router.get(
  '/my-orders/:id',
  verifyToken,
  authorize('Client'),
  orderIdValidator,
  validate,
  orderController.getMyOrderById
);

/**
 * @swagger
 * /api/orders/commerce:
 *   get:
 *     tags: [Orders]
 *     summary: Listar pedidos recibidos por el comercio autenticado
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [Pending, InProgress, Completed]
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt, total, status]
 *       - in: query
 *         name: sortDirection
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *     responses:
 *       200:
 *         description: Listado paginado de pedidos del comercio
 *       400:
 *         description: Parametros invalidos
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 */
router.get(
  '/commerce',
  verifyToken,
  authorize('Commerce'),
  listOrdersValidator,
  validate,
  orderController.getCommerceOrders
);

/**
 * @swagger
 * /api/orders/commerce/{id}:
 *   get:
 *     tags: [Orders]
 *     summary: Obtener detalle de un pedido del comercio
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Detalle del pedido del comercio
 *       400:
 *         description: Id invalido
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 *       404:
 *         description: Pedido no encontrado
 */
router.get(
  '/commerce/:id',
  verifyToken,
  authorize('Commerce'),
  orderIdValidator,
  validate,
  orderController.getCommerceOrderById
);

/**
 * @swagger
 * /api/orders/delivery:
 *   get:
 *     tags: [Orders]
 *     summary: Listar pedidos asignados al delivery autenticado
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [Pending, InProgress, Completed]
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt, total, status]
 *       - in: query
 *         name: sortDirection
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *     responses:
 *       200:
 *         description: Listado paginado de pedidos del delivery
 *       400:
 *         description: Parametros invalidos
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 */
router.get(
  '/delivery',
  verifyToken,
  authorize('Delivery'),
  listOrdersValidator,
  validate,
  orderController.getDeliveryOrders
);

/**
 * @swagger
 * /api/orders/delivery/{id}:
 *   get:
 *     tags: [Orders]
 *     summary: Obtener detalle de un pedido asignado al delivery
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Detalle del pedido para delivery
 *       400:
 *         description: Id invalido
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 *       404:
 *         description: Pedido no encontrado
 */
router.get(
  '/delivery/:id',
  verifyToken,
  authorize('Delivery'),
  orderIdValidator,
  validate,
  orderController.getDeliveryOrderById
);

/**
 * @swagger
 * /api/orders/{id}/assign-delivery:
 *   patch:
 *     tags: [Orders]
 *     summary: Asignar un delivery disponible a un pedido pendiente
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Delivery asignado correctamente
 *       400:
 *         description: Id invalido o estado no es Pending
 *       401:
 *         description: No autorizado
 *       403:
 *         description: No tiene permisos sobre este pedido
 *       404:
 *         description: Pedido no encontrado
 *       409:
 *         description: No hay delivery disponible
 */
router.patch(
  '/:id/assign-delivery',
  verifyToken,
  authorize('Commerce'),
  orderIdValidator,
  validate,
  orderController.assignDelivery
);

/**
 * @swagger
 * /api/orders/{id}/complete:
 *   patch:
 *     tags: [Orders]
 *     summary: Marcar como completado un pedido en progreso
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Pedido completado correctamente
 *       400:
 *         description: Id invalido o estado no es InProgress
 *       401:
 *         description: No autorizado
 *       403:
 *         description: No tiene permisos sobre este pedido
 *       404:
 *         description: Pedido no encontrado
 */
router.patch(
  '/:id/complete',
  verifyToken,
  authorize('Delivery'),
  orderIdValidator,
  validate,
  orderController.completeOrder
);

/**
 * @swagger
 * /api/orders:
 *   post:
 *     tags: [Orders]
 *     summary: Crear un nuevo pedido como cliente
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [addressId, items]
 *             properties:
 *               addressId:
 *                 type: string
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required: [productId, quantity]
 *                   properties:
 *                     productId:
 *                       type: string
 *                     quantity:
 *                       type: integer
 *     responses:
 *       201:
 *         description: Pedido creado correctamente
 *       400:
 *         description: Errores de validacion o productos de distintos comercios
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 *       404:
 *         description: Direccion o productos no encontrados
 */
router.post(
  '/',
  verifyToken,
  authorize('Client'),
  createOrderValidator,
  validate,
  orderController.createOrder
);

module.exports = router;
