const express = require('express');
const router = express.Router();

const clientController = require('../controllers/clientController');
const addressController = require('../controllers/addressController');
const { isAuth, hasRole } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const upload = require('../config/multer');
const {
  profileValidator,
  addressValidator,
  orderValidator,
  mongoIdParam
} = require('../validators/clientValidator');

router.use(isAuth, hasRole('Client'));

// Home y catalogo
router.get('/', clientController.home);
router.get('/commerces/:typeId', clientController.listCommerces);
router.get('/catalog/:commerceId', clientController.catalog);

// Favoritos
router.get('/favorites', clientController.listFavorites);
router.post('/favorites/:commerceId/toggle', mongoIdParam('commerceId'), validate, clientController.toggleFavorite);

// Carrito y checkout
router.post('/cart/add/:productId', mongoIdParam('productId'), validate, clientController.addToCart);
router.post('/cart/remove/:productId', mongoIdParam('productId'), validate, clientController.removeFromCart);
router.get('/checkout', clientController.checkout);
router.post('/orders', orderValidator, validate, clientController.createOrder);

// Perfil
router.get('/profile', clientController.showProfile);
router.post('/profile', upload.single('profileImage'), profileValidator, validate, clientController.updateProfile);

// Pedidos
router.get('/orders', clientController.listOrders);
router.get('/orders/:id', clientController.orderDetail);

// Direcciones
router.get('/addresses', addressController.listAddresses);
router.get('/addresses/create', addressController.showCreate);
router.post('/addresses/create', addressValidator, validate, addressController.create);
router.get('/addresses/edit/:id', addressController.showEdit);
router.post('/addresses/edit/:id', mongoIdParam('id'), addressValidator, validate, addressController.update);
router.get('/addresses/delete/:id', addressController.showDelete);
router.post('/addresses/delete/:id', mongoIdParam('id'), validate, addressController.remove);

module.exports = router;
