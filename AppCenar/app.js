require('dotenv').config();
const fs = require('fs');
const path = require('path');
const express = require('express');
const { engine } = require('express-handlebars');
const session = require('express-session');
const flash = require('connect-flash');
const multer = require('multer');

const connectDB = require('./config/db');
const seed = require('./utils/seed');
const helpers = require('./utils/helpers');

const authRoutes = require('./routes/authRoutes');
const clientRoutes = require('./routes/clientRoutes');
const commerceRoutes = require('./routes/commerceRoutes');
const deliveryRoutes = require('./routes/deliveryRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Asegurar carpeta de imagenes subidas
fs.mkdirSync(path.join(__dirname, 'public/uploads'), { recursive: true });

// Configurar Handlebars
app.engine('hbs', engine({
  extname: 'hbs',
  defaultLayout: 'layout',
  layoutsDir: path.join(__dirname, 'views/layouts'),
  partialsDir: path.join(__dirname, 'views/partials'),
  helpers
}));
app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));

// Middlewares base
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: process.env.SESSION_SECRET || 'appcenar_secret_2025',
  resave: false,
  saveUninitialized: false
}));
app.use(flash());

// Variables globales para las vistas
app.use((req, res, next) => {
  const user = req.session.user || null;
  res.locals.user = user;
  res.locals.isAdmin = user ? user.role === 'Admin' : false;
  res.locals.isClient = user ? user.role === 'Client' : false;
  res.locals.isCommerce = user ? user.role === 'Commerce' : false;
  res.locals.isDelivery = user ? user.role === 'Delivery' : false;
  res.locals.errors = req.flash('errors');
  res.locals.success = req.flash('success');
  const oldFlash = req.flash('old');
  res.locals.old = oldFlash.length > 0 ? oldFlash[0] : {};
  next();
});

// Rutas
app.use('/', authRoutes);
app.use('/client', clientRoutes);
app.use('/commerce', commerceRoutes);
app.use('/delivery', deliveryRoutes);
app.use('/admin', adminRoutes);

// 404
app.use((req, res) => {
  res.status(404).render('error', {
    title: 'Página no encontrada',
    message: 'La página que buscas no existe.'
  });
});

// Manejo de errores (incluye multer)
app.use((err, req, res, next) => {
  console.log(err);
  if (err instanceof multer.MulterError) {
    const msg = err.code === 'LIMIT_FILE_SIZE'
      ? 'La imagen no puede superar los 2MB'
      : 'Error al subir la imagen';
    req.flash('errors', msg);
    return res.redirect(req.get('Referrer') || '/');
  }
  if (err.message && err.message.includes('Solo se permiten imágenes')) {
    req.flash('errors', err.message);
    return res.redirect(req.get('Referrer') || '/');
  }
  res.status(500).render('error', {
    title: 'Error del servidor',
    message: 'Ocurrió un error inesperado.'
  });
});

// Iniciar servidor
const start = async () => {
  await connectDB();
  await seed();
  app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
  });
};

start();
