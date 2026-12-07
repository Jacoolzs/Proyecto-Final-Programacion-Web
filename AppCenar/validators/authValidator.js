const { body } = require('express-validator');

const loginValidator = [
  body('userNameOrEmail')
    .trim()
    .notEmpty().withMessage('El usuario o correo es requerido'),
  body('password')
    .notEmpty().withMessage('La contraseña es requerida')
];

const registerValidator = [
  body('firstName')
    .trim()
    .notEmpty().withMessage('El nombre es requerido'),
  body('lastName')
    .trim()
    .notEmpty().withMessage('El apellido es requerido'),
  body('phone')
    .trim()
    .notEmpty().withMessage('El teléfono es requerido'),
  body('email')
    .trim()
    .notEmpty().withMessage('El correo es requerido')
    .isEmail().withMessage('Debe ingresar un correo válido'),
  body('userName')
    .trim()
    .notEmpty().withMessage('El nombre de usuario es requerido'),
  body('role')
    .isIn(['Client', 'Delivery']).withMessage('Debe seleccionar un rol válido'),
  body('profileImage').custom((value, { req }) => {
    if (!req.file) {
      throw new Error('La foto de perfil es requerida');
    }
    return true;
  }),
  body('password')
    .notEmpty().withMessage('La contraseña es requerida')
    .isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
  body('confirmPassword')
    .notEmpty().withMessage('Debe confirmar la contraseña')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Las contraseñas no coinciden');
      }
      return true;
    })
];

const registerCommerceValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('El nombre del comercio es requerido'),
  body('userName')
    .trim()
    .notEmpty().withMessage('El nombre de usuario es requerido'),
  body('phone')
    .trim()
    .notEmpty().withMessage('El teléfono es requerido'),
  body('email')
    .trim()
    .notEmpty().withMessage('El correo es requerido')
    .isEmail().withMessage('Debe ingresar un correo válido'),
  body('openingTime')
    .trim()
    .notEmpty().withMessage('La hora de apertura es requerida'),
  body('closingTime')
    .trim()
    .notEmpty().withMessage('La hora de cierre es requerida'),
  body('commerceType')
    .notEmpty().withMessage('El tipo de comercio es requerido')
    .isMongoId().withMessage('Debe seleccionar un tipo de comercio válido'),
  body('logo').custom((value, { req }) => {
    if (!req.file) {
      throw new Error('El logo del comercio es requerido');
    }
    return true;
  }),
  body('password')
    .notEmpty().withMessage('La contraseña es requerida')
    .isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
  body('confirmPassword')
    .notEmpty().withMessage('Debe confirmar la contraseña')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Las contraseñas no coinciden');
      }
      return true;
    })
];

const forgotPasswordValidator = [
  body('userNameOrEmail')
    .trim()
    .notEmpty().withMessage('Debe ingresar su usuario o correo')
];

const resetPasswordValidator = [
  body('password')
    .notEmpty().withMessage('La contraseña es requerida')
    .isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
  body('confirmPassword')
    .notEmpty().withMessage('Debe confirmar la contraseña')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Las contraseñas no coinciden');
      }
      return true;
    })
];

module.exports = {
  loginValidator,
  registerValidator,
  registerCommerceValidator,
  forgotPasswordValidator,
  resetPasswordValidator
};
