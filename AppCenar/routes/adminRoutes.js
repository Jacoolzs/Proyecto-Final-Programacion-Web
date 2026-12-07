const express = require('express');
const router = express.Router();

const adminController = require('../controllers/adminController');
const adminUserController = require('../controllers/adminUserController');
const commerceTypeController = require('../controllers/commerceTypeController');
const { isAuth, hasRole } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const upload = require('../config/multer');
const {
  configValidator,
  adminValidator,
  createCommerceTypeValidator,
  editCommerceTypeValidator,
  mongoIdParam
} = require('../validators/adminValidator');

router.use(isAuth, hasRole('Admin'));

// Dashboard y listados
router.get('/', adminController.dashboard);
router.get('/clients', adminController.listClients);
router.get('/deliveries', adminController.listDeliveries);
router.get('/commerces', adminController.listCommerces);
router.post('/users/:id/status', mongoIdParam('id'), validate, adminController.toggleUserStatus);

// Configuracion
router.get('/config', adminController.showConfig);
router.get('/config/edit', adminController.showEditConfig);
router.post('/config/edit', configValidator, validate, adminController.updateConfig);

// Administradores
router.get('/admins', adminUserController.listAdmins);
router.get('/admins/create', adminUserController.showCreate);
router.post('/admins/create', adminValidator, validate, adminUserController.create);
router.get('/admins/edit/:id', adminUserController.showEdit);
router.post('/admins/edit/:id', mongoIdParam('id'), adminValidator, validate, adminUserController.update);

// Tipos de comercio
router.get('/commerce-types', commerceTypeController.listCommerceTypes);
router.get('/commerce-types/create', commerceTypeController.showCreate);
router.post('/commerce-types/create', upload.single('icon'), createCommerceTypeValidator, validate, commerceTypeController.create);
router.get('/commerce-types/edit/:id', commerceTypeController.showEdit);
router.post('/commerce-types/edit/:id', upload.single('icon'), mongoIdParam('id'), editCommerceTypeValidator, validate, commerceTypeController.update);
router.get('/commerce-types/delete/:id', commerceTypeController.showDelete);
router.post('/commerce-types/delete/:id', mongoIdParam('id'), validate, commerceTypeController.remove);

module.exports = router;
