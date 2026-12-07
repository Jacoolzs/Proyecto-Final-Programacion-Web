const { body } = require('express-validator');

const standardAccountRules = [
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('El nombre es requerido'),
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('El apellido es requerido'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('El telefono es requerido'),
];

const commerceAccountRules = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('El correo no es valido'),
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
];

const validateAccountByRole = async (req, res, next) => {
  if (req.user.isDefault) {
    return next();
  }
  const rules = req.user.role === 'Commerce' ? commerceAccountRules : standardAccountRules;
  await Promise.all(rules.map((rule) => rule.run(req)));
  next();
};

module.exports = { validateAccountByRole };
