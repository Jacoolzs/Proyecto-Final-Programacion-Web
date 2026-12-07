const express = require('express');
const router = express.Router();

const { verifyToken, authorize } = require('../middlewares/auth');
const adminDashboardController = require('../controllers/adminDashboardController');

/**
 * @swagger
 * /api/admin/dashboard:
 *   get:
 *     tags: [Admin Dashboard]
 *     summary: Obtener estadisticas generales de la plataforma
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Estadisticas del dashboard administrativo
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 */
router.get('/', verifyToken, authorize('Admin'), adminDashboardController.getDashboard);

module.exports = router;
