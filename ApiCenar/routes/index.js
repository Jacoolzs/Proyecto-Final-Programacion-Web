const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const accountRoutes = require('./accountRoutes');
const catalogRoutes = require('./catalogRoutes');
const orderRoutes = require('./orderRoutes');
const addressRoutes = require('./addressRoutes');
const favoriteRoutes = require('./favoriteRoutes');
const categoryRoutes = require('./categoryRoutes');
const productRoutes = require('./productRoutes');
const adminDashboardRoutes = require('./adminDashboardRoutes');
const adminUserRoutes = require('./adminUserRoutes');
const configurationRoutes = require('./configurationRoutes');
const commerceTypeRoutes = require('./commerceTypeRoutes');

router.use('/auth', authRoutes);
router.use('/account', accountRoutes);
router.use('/', catalogRoutes);
router.use('/orders', orderRoutes);
router.use('/addresses', addressRoutes);
router.use('/favorites', favoriteRoutes);
router.use('/categories', categoryRoutes);
router.use('/products', productRoutes);
router.use('/admin/dashboard', adminDashboardRoutes);
router.use('/admin/users', adminUserRoutes);
router.use('/configurations', configurationRoutes);
router.use('/admin/commerce-types', commerceTypeRoutes);

module.exports = router;
