const express = require('express');
const router = express.Router();

const deliveryController = require('../controllers/deliveryController');
const { isAuth, hasRole } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const upload = require('../config/multer');
const {
  profileValidator,
  mongoIdParam
} = require('../validators/deliveryValidator');

router.use(isAuth, hasRole('Delivery'));

// Pedidos asignados
router.get('/', deliveryController.home);
router.get('/orders/:id', deliveryController.orderDetail);
router.post('/orders/:id/complete', mongoIdParam('id'), validate, deliveryController.completeOrder);

// Perfil
router.get('/profile', deliveryController.showProfile);
router.post('/profile', upload.single('profileImage'), profileValidator, validate, deliveryController.updateProfile);

module.exports = router;
