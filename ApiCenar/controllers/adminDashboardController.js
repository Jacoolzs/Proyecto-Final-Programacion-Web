const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');

const getDashboard = async (req, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const [
      totalOrders,
      todayOrders,
      activeCommerces,
      inactiveCommerces,
      activeClients,
      inactiveClients,
      activeDeliveries,
      inactiveDeliveries,
      totalProducts,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ createdAt: { $gte: startOfDay } }),
      User.countDocuments({ role: 'Commerce', isActive: true }),
      User.countDocuments({ role: 'Commerce', isActive: false }),
      User.countDocuments({ role: 'Client', isActive: true }),
      User.countDocuments({ role: 'Client', isActive: false }),
      User.countDocuments({ role: 'Delivery', isActive: true }),
      User.countDocuments({ role: 'Delivery', isActive: false }),
      Product.countDocuments(),
    ]);

    return res.status(200).json({
      orders: { total: totalOrders, today: todayOrders },
      commerces: { active: activeCommerces, inactive: inactiveCommerces },
      clients: { active: activeClients, inactive: inactiveClients },
      deliveries: { active: activeDeliveries, inactive: inactiveDeliveries },
      products: { total: totalProducts },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

module.exports = { getDashboard };
