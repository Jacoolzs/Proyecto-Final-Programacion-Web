const { body } = require('express-validator');

const loginValidator = [
  body('userNameOrEmail')
    .trim()
    .notEmpty()
    .withMessage('El usuario o correo es requerido'),
  body('password')
    .notEmpty()
    .withMessage('La contrasena es requerida'),
];

const registerStandardRules = [
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('El nombre es requerido'),
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('El apellido es requerido'),
  body('userName')
    .trim()
    .notEmpty()
    .withMessage('El nombre de usuario es requerido'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('El correo no es valido'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('La contrasena debe tener al menos 6 caracteres'),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.password) {
      throw new Error('Las contrasenas no coinciden');
    }
    return true;
  }),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('El telefono es requerido'),
  body('profileImage').custom((value, { req }) => {
    if (!req.file) {
      throw new Error('La imagen de perfil es requerida');
    }
    return true;
  }),
];

const registerCommerceValidator = [
  body('userName')
    .trim()
    .notEmpty()
    .withMessage('El nombre de usuario es requerido'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('El correo no es valido'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('La contrasena debe tener al menos 6 caracteres'),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.password) {
      throw new Error('Las contrasenas no coinciden');
    }
    return true;
  }),
  body('name')
    .trim()
    .notEmpty()
    .withMessage('El nombre del comercio es requerido'),
  body('description').optional().trim(),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('El telefono es requerido'),
  body('openingTime')
    .trim()
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage('La hora de apertura debe tener formato HH:mm'),
  body('closingTime')
    .trim()
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage('La hora de cierre debe tener formato HH:mm'),
  body('commerceTypeId')
    .isMongoId()
    .withMessage('El tipo de comercio no es valido'),
  body('logo').custom((value, { req }) => {
    if (!req.file) {
      throw new Error('El logo es requerido');
    }
    return true;
  }),
];

const confirmEmailValidator = [
  body('token')
    .trim()
    .notEmpty()
    .withMessage('El token es requerido'),
];

const forgotPasswordValidator = [
  body('userNameOrEmail')
    .trim()
    .notEmpty()
    .withMessage('El usuario o correo es requerido'),
];

const resetPasswordValidator = [
  body('token')
    .trim()
    .notEmpty()
    .withMessage('El token es requerido'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('La contrasena debe tener al menos 6 caracteres'),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.password) {
      throw new Error('Las contrasenas no coinciden');
    }
    return true;
  }),
];

module.exports = {
  loginValidator,
  registerClientValidator: registerStandardRules,
  registerDeliveryValidator: registerStandardRules,
  registerCommerceValidator,
  confirmEmailValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
};
