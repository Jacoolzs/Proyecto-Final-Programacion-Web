const express = require('express');
const router = express.Router();

const { verifyToken, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const catalogController = require('../controllers/catalogController');
const {
  getCommerceTypesValidator,
  getCommercesValidator,
  getCatalogValidator,
} = require('../validators/catalogValidator');

/**
 * @swagger
 * /api/commerce-types:
 *   get:
 *     tags: [Catalog]
 *     summary: Listar tipos de comercio activos para el cliente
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
 *           enum: [name, createdAt]
 *       - in: query
 *         name: sortDirection
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *     responses:
 *       200:
 *         description: Listado paginado de tipos de comercio activos
 *       400:
 *         description: Parametros de consulta invalidos
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 */
router.get(
  '/commerce-types',
  verifyToken,
  authorize('Client'),
  getCommerceTypesValidator,
  validate,
  catalogController.getCommerceTypes
);

/**
 * @swagger
 * /api/commerce:
 *   get:
 *     tags: [Catalog]
 *     summary: Listar comercios activos para el cliente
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
 *         name: commerceTypeId
 *         schema:
 *           type: string
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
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
 *         description: Listado paginado de comercios activos
 *       400:
 *         description: Parametros de consulta invalidos
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 */
router.get(
  '/commerce',
  verifyToken,
  authorize('Client'),
  getCommercesValidator,
  validate,
  catalogController.getCommerces
);

/**
 * @swagger
 * /api/commerce/{commerceId}/catalog:
 *   get:
 *     tags: [Catalog]
 *     summary: Obtener catalogo de categorias y productos activos de un comercio
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: commerceId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Catalogo del comercio
 *       400:
 *         description: Id invalido
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 *       404:
 *         description: Comercio no encontrado
 */
router.get(
  '/commerce/:commerceId/catalog',
  verifyToken,
  authorize('Client'),
  getCatalogValidator,
  validate,
  catalogController.getCommerceCatalog
);

module.exports = router;
