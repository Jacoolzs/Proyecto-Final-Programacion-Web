const express = require('express');
const router = express.Router();

const { verifyToken, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const configurationController = require('../controllers/configurationController');
const {
  listConfigurationsValidator,
  configurationKeyValidator,
  updateConfigurationValidator,
} = require('../validators/configurationValidator');

/**
 * @swagger
 * /api/configurations:
 *   get:
 *     tags: [Configurations]
 *     summary: Listar configuraciones del sistema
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
 *           enum: [key, createdAt]
 *       - in: query
 *         name: sortDirection
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *     responses:
 *       200:
 *         description: Listado paginado de configuraciones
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
  listConfigurationsValidator,
  validate,
  configurationController.getConfigurations
);

/**
 * @swagger
 * /api/configurations/{key}:
 *   get:
 *     tags: [Configurations]
 *     summary: Obtener una configuracion por clave
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: key
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Detalle de la configuracion
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 *       404:
 *         description: Configuracion no encontrada
 */
router.get(
  '/:key',
  verifyToken,
  authorize('Admin'),
  configurationKeyValidator,
  validate,
  configurationController.getConfigurationByKey
);

/**
 * @swagger
 * /api/configurations/{key}:
 *   put:
 *     tags: [Configurations]
 *     summary: Actualizar el valor de una configuracion
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: key
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [value]
 *             properties:
 *               key:
 *                 type: string
 *               value:
 *                 type: string
 *     responses:
 *       200:
 *         description: Configuracion actualizada correctamente
 *       400:
 *         description: Valor invalido
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 *       404:
 *         description: Configuracion no encontrada
 */
router.put(
  '/:key',
  verifyToken,
  authorize('Admin'),
  updateConfigurationValidator,
  validate,
  configurationController.updateConfiguration
);

module.exports = router;
