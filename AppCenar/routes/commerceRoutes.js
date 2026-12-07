const express = require('express');
const router = express.Router();

const commerceController = require('../controllers/commerceController');
const categoryController = require('../controllers/categoryController');
const productController = require('../controllers/productController');
const { isAuth, hasRole } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const upload = require('../config/multer');
const {
  commerceProfileValidator,
  categoryValidator,
  createProductValidator,
  updateProductValidator,
  mongoIdParam
} = require('../validators/commerceValidator');

router.use(isAuth, hasRole('Commerce'));

// Pedidos
router.get('/', commerceController.home);
router.get('/orders/:id', commerceController.orderDetail);
router.post('/orders/:id/assign', mongoIdParam('id'), validate, commerceController.assignDelivery);

// Perfil
router.get('/profile', commerceController.showProfile);
router.post('/profile', upload.single('logo'), commerceProfileValidator, validate, commerceController.updateProfile);

// Categorias
router.get('/categories', categoryController.listCategories);
router.get('/categories/create', categoryController.showCreate);
router.post('/categories/create', categoryValidator, validate, categoryController.create);
router.get('/categories/edit/:id', categoryController.showEdit);
router.post('/categories/edit/:id', mongoIdParam('id'), categoryValidator, validate, categoryController.update);
router.get('/categories/delete/:id', categoryController.showDelete);
router.post('/categories/delete/:id', mongoIdParam('id'), validate, categoryController.remove);

// Productos
router.get('/products', productController.listProducts);
router.get('/products/create', productController.showCreate);
router.post('/products/create', upload.single('image'), createProductValidator, validate, productController.create);
router.get('/products/edit/:id', productController.showEdit);
router.post('/products/edit/:id', upload.single('image'), mongoIdParam('id'), updateProductValidator, validate, productController.update);
router.get('/products/delete/:id', productController.showDelete);
router.post('/products/delete/:id', mongoIdParam('id'), validate, productController.remove);

module.exports = router;
