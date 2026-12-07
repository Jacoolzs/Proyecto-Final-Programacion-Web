const fs = require('fs');
const { validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    // Borrar archivos subidos si la validacion falla
    if (req.file && req.file.path) {
      fs.unlink(req.file.path, () => {});
    }
    if (req.files) {
      const files = Array.isArray(req.files)
        ? req.files
        : Object.values(req.files).flat();
      files.forEach((f) => {
        if (f && f.path) fs.unlink(f.path, () => {});
      });
    }

    const errors = result.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
    }));

    return res.status(400).json({
      message: 'Errores de validacion',
      errors,
    });
  }
  next();
};

module.exports = validate;
