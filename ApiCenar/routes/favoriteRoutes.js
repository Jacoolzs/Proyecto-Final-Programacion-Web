const express = require('express');
const router = express.Router();

const { verifyToken, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const favoriteController = require('../controllers/favoriteController');
const {
  listFavoritesValidator,
  createFavoriteValidator,
  deleteFavoriteValidator,
} = require('../validators/favoriteValidator');

/**
 * @swagger
 * /api/favorites:
 *   get:
 *     tags: [Favorites]
 *     summary: Listar comercios favoritos del cliente autenticado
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
 *         name: sortDirection
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *     responses:
 *       200:
 *         description: Listado paginado de favoritos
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
  listFavoritesValidator,
  validate,
  favoriteController.getFavorites
);

/**
 * @swagger
 * /api/favorites:
 *   post:
 *     tags: [Favorites]
 *     summary: Agregar un comercio a favoritos
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [commerceId]
 *             properties:
 *               commerceId:
 *                 type: string
 *     responses:
 *       201:
 *         description: Comercio agregado a favoritos
 *       400:
 *         description: Id invalido
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 *       404:
 *         description: Comercio no encontrado
 *       409:
 *         description: El comercio ya esta en favoritos
 */
router.post(
  '/',
  verifyToken,
  authorize('Client'),
  createFavoriteValidator,
  validate,
  favoriteController.addFavorite
);

/**
 * @swagger
 * /api/favorites/{commerceId}:
 *   delete:
 *     tags: [Favorites]
 *     summary: Eliminar un comercio de favoritos
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: commerceId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Favorito eliminado correctamente
 *       400:
 *         description: Id invalido
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 *       404:
 *         description: Favorito no encontrado
 */
router.delete(
  '/:commerceId',
  verifyToken,
  authorize('Client'),
  deleteFavoriteValidator,
  validate,
  favoriteController.removeFavorite
);

module.exports = router;
