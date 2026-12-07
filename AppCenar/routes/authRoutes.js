const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const { isGuest } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const upload = require('../config/multer');
const {
  loginValidator,
  registerValidator,
  registerCommerceValidator,
  forgotPasswordValidator,
  resetPasswordValidator
} = require('../validators/authValidator');

router.get('/', isGuest, authController.showLogin);
router.post('/login', isGuest, loginValidator, validate, authController.login);

router.get('/register', isGuest, authController.showRegister);
router.post('/register', isGuest, upload.single('profileImage'), registerValidator, validate, authController.register);

router.get('/register-commerce', isGuest, authController.showRegisterCommerce);
router.post('/register-commerce', isGuest, upload.single('logo'), registerCommerceValidator, validate, authController.registerCommerce);

router.get('/activate/:token', authController.activate);

router.get('/forgot-password', isGuest, authController.showForgotPassword);
router.post('/forgot-password', isGuest, forgotPasswordValidator, validate, authController.forgotPassword);

router.get('/reset-password/:token', isGuest, authController.showResetPassword);
router.post('/reset-password/:token', isGuest, resetPasswordValidator, validate, authController.resetPassword);

router.get('/logout', authController.logout);

module.exports = router;
