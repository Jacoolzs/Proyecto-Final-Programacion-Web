const User = require('../models/User');

const getHomeByRole = (role) => {
  switch (role) {
    case 'Client':
      return '/client';
    case 'Commerce':
      return '/commerce';
    case 'Delivery':
      return '/delivery';
    case 'Admin':
      return '/admin';
    default:
      return '/';
  }
};

const isAuth = async (req, res, next) => {
  if (!req.session.user) {
    req.flash('errors', 'Debe iniciar sesión para acceder');
    return res.redirect('/');
  }
  // Si el admin lo inactivo o lo borraron, se cierra la sesion
  const user = await User.findById(req.session.user.id).select('isActive').lean();
  if (!user || !user.isActive) {
    req.session.user = null;
    req.flash('errors', 'Su cuenta está inactiva, revise su correo o contacte a un administrador');
    return res.redirect('/');
  }
  next();
};

const isGuest = (req, res, next) => {
  if (req.session.user) {
    return res.redirect(getHomeByRole(req.session.user.role));
  }
  next();
};

const hasRole = (...roles) => {
  return (req, res, next) => {
    if (!req.session.user) {
      req.flash('errors', 'Debe iniciar sesión para acceder');
      return res.redirect('/');
    }
    if (!roles.includes(req.session.user.role)) {
      req.flash('errors', 'No tiene permisos para acceder a esta sección');
      return res.redirect(getHomeByRole(req.session.user.role));
    }
    next();
  };
};

module.exports = {
  isAuth,
  isGuest,
  hasRole,
  getHomeByRole
};
