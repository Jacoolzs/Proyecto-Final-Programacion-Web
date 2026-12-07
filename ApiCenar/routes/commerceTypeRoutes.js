const express = require('express');
const router = express.Router();

const upload = require('../config/multer');
const { verifyToken, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const commerceTypeController = require('../controllers/commerceTypeController');
const {
  listCommerceTypesValidator,
  commerceTypeIdValidator,
  createCommerceTypeValidator,
  updateCommerceTypeValidator,
} = require('../validators/commerceTypeValidator');

/**
 * @swagger
 * /api/admin/commerce-types:
 *   get:
 *     tags: [Admin Commerce Types]
 *     summary: Listar tipos de comercio con conteo de comercios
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
 *         name: isActive
 *         schema:
 *           type: string
 *           enum: [true, false]
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [name, createdAt]
 *       - in: query
 *         name: sortDirection
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *     responses:
 *       200:
 *         description: Listado paginado de tipos de comercio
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
  authorize('Admin'),
  listCommerceTypesValidator,
  validate,
  commerceTypeController.getCommerceTypes
);

/**
 * @swagger
 * /api/admin/commerce-types/{id}:
 *   get:
 *     tags: [Admin Commerce Types]
 *     summary: Obtener detalle de un tipo de comercio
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
 *         description: Detalle del tipo de comercio
 *       400:
 *         description: Id invalido
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 *       404:
 *         description: Tipo de comercio no encontrado
 */
router.get(
  '/:id',
  verifyToken,
  authorize('Admin'),
  commerceTypeIdValidator,
  validate,
  commerceTypeController.getCommerceTypeById
);

/**
 * @swagger
 * /api/admin/commerce-types:
 *   post:
 *     tags: [Admin Commerce Types]
 *     summary: Crear un tipo de comercio
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [name, icon]
 *             properties:
 *               name:
 *                 type: string
 *               isActive:
 *                 type: boolean
 *               icon:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Tipo de comercio creado correctamente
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
  authorize('Admin'),
  upload.single('icon'),
  createCommerceTypeValidator,
  validate,
  commerceTypeController.createCommerceType
);

/**
 * @swagger
 * /api/admin/commerce-types/{id}:
 *   put:
 *     tags: [Admin Commerce Types]
 *     summary: Actualizar un tipo de comercio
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
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name:
 *                 type: string
 *               isActive:
 *                 type: boolean
 *               icon:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Tipo de comercio actualizado correctamente
 *       400:
 *         description: Errores de validacion
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 *       404:
 *         description: Tipo de comercio no encontrado
 */
router.put(
  '/:id',
  verifyToken,
  authorize('Admin'),
  upload.single('icon'),
  updateCommerceTypeValidator,
  validate,
  commerceTypeController.updateCommerceType
);

/**
 * @swagger
 * /api/admin/commerce-types/{id}:
 *   delete:
 *     tags: [Admin Commerce Types]
 *     summary: Eliminar un tipo de comercio en cascada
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
 *         description: Tipo de comercio eliminado correctamente
 *       400:
 *         description: Id invalido
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 *       404:
 *         description: Tipo de comercio no encontrado
 */
router.delete(
  '/:id',
  verifyToken,
  authorize('Admin'),
  commerceTypeIdValidator,
  validate,
  commerceTypeController.deleteCommerceType
);

module.exports = router;
