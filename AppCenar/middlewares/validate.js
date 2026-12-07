const fs = require('fs');
const { validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // Borrar archivo subido si falla la validacion
    if (req.file && req.file.path) {
      fs.unlink(req.file.path, () => {});
    }

    const messages = errors.array().map((err) => err.msg);
    const oldData = { ...req.body };
    delete oldData.password;
    delete oldData.confirmPassword;

    req.flash('errors', messages);
    req.flash('old', oldData);
    return res.redirect(req.get('Referrer') || '/');
  }
  next();
};

module.exports = validate;
