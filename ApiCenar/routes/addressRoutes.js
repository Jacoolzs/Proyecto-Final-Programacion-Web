const express = require('express');
const router = express.Router();

const { verifyToken, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const addressController = require('../controllers/addressController');
const {
  listAddressesValidator,
  addressIdValidator,
  addressBodyValidator,
  updateAddressValidator,
} = require('../validators/addressValidator');

/**
 * @swagger
 * /api/addresses:
 *   get:
 *     tags: [Addresses]
 *     summary: Listar direcciones del cliente autenticado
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
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [label, createdAt]
 *       - in: query
 *         name: sortDirection
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *     responses:
 *       200:
 *         description: Listado paginado de direcciones
 *       400:
 *         description: Parametros invalidos
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 */
router.get(
  '/',
  verifyToken,
  authorize('Client'),
  listAddressesValidator,
  validate,
  addressController.getAddresses
);

/**
 * @swagger
 * /api/addresses/{id}:
 *   get:
 *     tags: [Addresses]
 *     summary: Obtener una direccion por id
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
 *         description: Detalle de la direccion
 *       400:
 *         description: Id invalido
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 *       404:
 *         description: Direccion no encontrada
 */
router.get(
  '/:id',
  verifyToken,
  authorize('Client'),
  addressIdValidator,
  validate,
  addressController.getAddressById
);

/**
 * @swagger
 * /api/addresses:
 *   post:
 *     tags: [Addresses]
 *     summary: Crear una nueva direccion
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [label, street, sector, city, reference]
 *             properties:
 *               label:
 *                 type: string
 *               street:
 *                 type: string
 *               sector:
 *                 type: string
 *               city:
 *                 type: string
 *               reference:
 *                 type: string
 *     responses:
 *       201:
 *         description: Direccion creada correctamente
 *       400:
 *         description: Errores de validacion
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 */
router.post(
  '/',
  verifyToken,
  authorize('Client'),
  addressBodyValidator,
  validate,
  addressController.createAddress
);

/**
 * @swagger
 * /api/addresses/{id}:
 *   put:
 *     tags: [Addresses]
 *     summary: Actualizar una direccion existente
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [label, street, sector, city, reference]
 *             properties:
 *               label:
 *                 type: string
 *               street:
 *                 type: string
 *               sector:
 *                 type: string
 *               city:
 *                 type: string
 *               reference:
 *                 type: string
 *     responses:
 *       200:
 *         description: Direccion actualizada correctamente
 *       400:
 *         description: Errores de validacion
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 *       404:
 *         description: Direccion no encontrada
 */
router.put(
  '/:id',
  verifyToken,
  authorize('Client'),
  updateAddressValidator,
  validate,
  addressController.updateAddress
);

/**
 * @swagger
 * /api/addresses/{id}:
 *   delete:
 *     tags: [Addresses]
 *     summary: Eliminar una direccion
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Direccion eliminada correctamente
 *       400:
 *         description: Id invalido
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 *       404:
 *         description: Direccion no encontrada
 */
router.delete(
  '/:id',
  verifyToken,
  authorize('Client'),
  addressIdValidator,
  validate,
  addressController.deleteAddress
);

module.exports = router;
