const express = require('express');
const router = express.Router();

const { verifyToken, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const adminUserController = require('../controllers/adminUserController');
const {
  listUsersValidator,
  createAdminValidator,
  updateAdminValidator,
  updateUserStatusValidator,
} = require('../validators/adminUserValidator');

/**
 * @swagger
 * /api/admin/users/clients:
 *   get:
 *     tags: [Admin Users]
 *     summary: Listar clientes registrados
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
 *           enum: [firstName, lastName, email, createdAt]
 *       - in: query
 *         name: sortDirection
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *     responses:
 *       200:
 *         description: Listado paginado de clientes
 *       400:
 *         description: Parametros invalidos
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 */
router.get(
  '/clients',
  verifyToken,
  authorize('Admin'),
  listUsersValidator,
  validate,
  adminUserController.getClients
);

/**
 * @swagger
 * /api/admin/users/deliveries:
 *   get:
 *     tags: [Admin Users]
 *     summary: Listar repartidores registrados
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
 *           enum: [firstName, lastName, email, createdAt]
 *       - in: query
 *         name: sortDirection
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *     responses:
 *       200:
 *         description: Listado paginado de deliveries
 *       400:
 *         description: Parametros invalidos
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 */
router.get(
  '/deliveries',
  verifyToken,
  authorize('Admin'),
  listUsersValidator,
  validate,
  adminUserController.getDeliveries
);

/**
 * @swagger
 * /api/admin/users/commerces:
 *   get:
 *     tags: [Admin Users]
 *     summary: Listar comercios registrados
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
 *         description: Listado paginado de comercios
 *       400:
 *         description: Parametros invalidos
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 */
router.get(
  '/commerces',
  verifyToken,
  authorize('Admin'),
  listUsersValidator,
  validate,
  adminUserController.getCommerces
);

/**
 * @swagger
 * /api/admin/users/admins:
 *   get:
 *     tags: [Admin Users]
 *     summary: Listar administradores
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
 *           enum: [firstName, lastName, userName, email, createdAt]
 *       - in: query
 *         name: sortDirection
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *     responses:
 *       200:
 *         description: Listado paginado de administradores
 *       400:
 *         description: Parametros invalidos
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 */
router.get(
  '/admins',
  verifyToken,
  authorize('Admin'),
  listUsersValidator,
  validate,
  adminUserController.getAdmins
);

/**
 * @swagger
 * /api/admin/users/admins:
 *   post:
 *     tags: [Admin Users]
 *     summary: Crear un nuevo usuario administrador
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [firstName, lastName, userName, email, password, confirmPassword, phone]
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               userName:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               confirmPassword:
 *                 type: string
 *               phone:
 *                 type: string
 *     responses:
 *       201:
 *         description: Administrador creado correctamente
 *       400:
 *         description: Errores de validacion
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 *       409:
 *         description: Usuario o correo duplicado
 */
router.post(
  '/admins',
  verifyToken,
  authorize('Admin'),
  createAdminValidator,
  validate,
  adminUserController.createAdmin
);

/**
 * @swagger
 * /api/admin/users/admins/{id}:
 *   put:
 *     tags: [Admin Users]
 *     summary: Actualizar un administrador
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
 *             required: [firstName, lastName, userName, email, phone]
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               userName:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               confirmPassword:
 *                 type: string
 *               phone:
 *                 type: string
 *     responses:
 *       200:
 *         description: Administrador actualizado correctamente
 *       400:
 *         description: Errores de validacion
 *       401:
 *         description: No autorizado
 *       403:
 *         description: No puede modificar su propio usuario o al admin por defecto
 *       404:
 *         description: Administrador no encontrado
 *       409:
 *         description: Usuario o correo duplicado
 */
router.put(
  '/admins/:id',
  verifyToken,
  authorize('Admin'),
  updateAdminValidator,
  validate,
  adminUserController.updateAdmin
);

/**
 * @swagger
 * /api/admin/users/{id}/status:
 *   patch:
 *     tags: [Admin Users]
 *     summary: Activar o desactivar un usuario de cualquier rol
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
 *             required: [isActive]
 *             properties:
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Estado del usuario actualizado
 *       400:
 *         description: Errores de validacion
 *       401:
 *         description: No autorizado
 *       403:
 *         description: No puede modificar su propio usuario o al admin por defecto
 *       404:
 *         description: Usuario no encontrado
 */
router.patch(
  '/:id/status',
  verifyToken,
  authorize('Admin'),
  updateUserStatusValidator,
  validate,
  adminUserController.updateUserStatus
);

module.exports = router;
