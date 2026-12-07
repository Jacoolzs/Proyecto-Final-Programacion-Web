const express = require('express');
const router = express.Router();

const upload = require('../config/multer');
const { verifyToken } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { validateAccountByRole } = require('../validators/accountValidator');
const accountController = require('../controllers/accountController');

/**
 * @swagger
 * /api/account/me:
 *   get:
 *     tags: [Account]
 *     summary: Obtener perfil del usuario autenticado
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Perfil del usuario
 *       401:
 *         description: No autorizado
 */
router.get('/me', verifyToken, accountController.getMe);

/**
 * @swagger
 * /api/account/me:
 *   patch:
 *     tags: [Account]
 *     summary: Actualizar perfil del usuario autenticado segun su rol
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               email:
 *                 type: string
 *               phone:
 *                 type: string
 *               openingTime:
 *                 type: string
 *                 example: "08:00"
 *               closingTime:
 *                 type: string
 *                 example: "22:00"
 *               profileImage:
 *                 type: string
 *                 format: binary
 *               logo:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Perfil actualizado correctamente
 *       400:
 *         description: Errores de validacion
 *       401:
 *         description: No autorizado
 *       403:
 *         description: El administrador por defecto no puede modificarse
 *       409:
 *         description: El correo ya esta en uso
 */
router.patch(
  '/me',
  verifyToken,
  upload.fields([
    { name: 'profileImage', maxCount: 1 },
    { name: 'logo', maxCount: 1 },
  ]),
  validateAccountByRole,
  validate,
  accountController.updateMe
);

module.exports = router;
