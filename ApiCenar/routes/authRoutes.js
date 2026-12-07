const express = require('express');
const router = express.Router();

const upload = require('../config/multer');
const validate = require('../middlewares/validate');
const authController = require('../controllers/authController');
const {
  loginValidator,
  registerClientValidator,
  registerDeliveryValidator,
  registerCommerceValidator,
  confirmEmailValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
} = require('../validators/authValidator');

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Iniciar sesion con usuario o correo
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userNameOrEmail, password]
 *             properties:
 *               userNameOrEmail:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Inicio de sesion exitoso
 *       400:
 *         description: Datos faltantes o invalidos
 *       401:
 *         description: Credenciales incorrectas o cuenta inactiva
 */
router.post('/login', loginValidator, validate, authController.login);

/**
 * @swagger
 * /api/auth/register-client:
 *   post:
 *     tags: [Auth]
 *     summary: Registrar un nuevo cliente
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [firstName, lastName, userName, email, password, confirmPassword, phone, profileImage]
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
 *               profileImage:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Cliente registrado correctamente
 *       400:
 *         description: Errores de validacion
 *       409:
 *         description: Usuario o correo duplicado
 */
router.post(
  '/register-client',
  upload.single('profileImage'),
  registerClientValidator,
  validate,
  authController.registerClient
);

/**
 * @swagger
 * /api/auth/register-delivery:
 *   post:
 *     tags: [Auth]
 *     summary: Registrar un nuevo delivery
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [firstName, lastName, userName, email, password, confirmPassword, phone, profileImage]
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
 *               profileImage:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Delivery registrado correctamente
 *       400:
 *         description: Errores de validacion
 *       409:
 *         description: Usuario o correo duplicado
 */
router.post(
  '/register-delivery',
  upload.single('profileImage'),
  registerDeliveryValidator,
  validate,
  authController.registerDelivery
);

/**
 * @swagger
 * /api/auth/register-commerce:
 *   post:
 *     tags: [Auth]
 *     summary: Registrar un nuevo comercio
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [userName, email, password, confirmPassword, name, phone, openingTime, closingTime, commerceTypeId, logo]
 *             properties:
 *               userName:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               confirmPassword:
 *                 type: string
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               phone:
 *                 type: string
 *               openingTime:
 *                 type: string
 *                 example: "08:00"
 *               closingTime:
 *                 type: string
 *                 example: "22:00"
 *               commerceTypeId:
 *                 type: string
 *               logo:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Comercio registrado correctamente
 *       400:
 *         description: Errores de validacion o tipo de comercio invalido
 *       409:
 *         description: Usuario o correo duplicado
 */
router.post(
  '/register-commerce',
  upload.single('logo'),
  registerCommerceValidator,
  validate,
  authController.registerCommerce
);

/**
 * @swagger
 * /api/auth/confirm-email:
 *   post:
 *     tags: [Auth]
 *     summary: Activar cuenta mediante token de confirmacion
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token]
 *             properties:
 *               token:
 *                 type: string
 *     responses:
 *       200:
 *         description: Cuenta activada correctamente
 *       400:
 *         description: Token faltante o expirado
 *       404:
 *         description: Token no encontrado
 */
router.post('/confirm-email', confirmEmailValidator, validate, authController.confirmEmail);

/**
 * @swagger
 * /api/auth/forgot-password:
 *   post:
 *     tags: [Auth]
 *     summary: Solicitar token de recuperacion de contrasena
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userNameOrEmail]
 *             properties:
 *               userNameOrEmail:
 *                 type: string
 *     responses:
 *       200:
 *         description: Solicitud procesada
 *       400:
 *         description: Campo requerido faltante
 */
router.post('/forgot-password', forgotPasswordValidator, validate, authController.forgotPassword);

/**
 * @swagger
 * /api/auth/reset-password:
 *   post:
 *     tags: [Auth]
 *     summary: Restablecer contrasena con token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token, password, confirmPassword]
 *             properties:
 *               token:
 *                 type: string
 *               password:
 *                 type: string
 *               confirmPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Contrasena actualizada correctamente
 *       400:
 *         description: Token invalido/expirado o contrasenas no coinciden
 */
router.post('/reset-password', resetPasswordValidator, validate, authController.resetPassword);

module.exports = router;
