const User = require('../models/User');
const Commerce = require('../models/Commerce');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Configuration = require('../models/Configuration');

const dashboard = async (req, res) => {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [
      totalOrders,
      todayOrders,
      activeCommerces,
      inactiveCommerces,
      activeClients,
      inactiveClients,
      activeDeliveries,
      inactiveDeliveries,
      totalProducts
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ createdAt: { $gte: startOfToday } }),
      User.countDocuments({ role: 'Commerce', isActive: true }),
      User.countDocuments({ role: 'Commerce', isActive: false }),
      User.countDocuments({ role: 'Client', isActive: true }),
      User.countDocuments({ role: 'Client', isActive: false }),
      User.countDocuments({ role: 'Delivery', isActive: true }),
      User.countDocuments({ role: 'Delivery', isActive: false }),
      Product.countDocuments()
    ]);

    res.render('admin/dashboard', {
      title: 'Panel de administración',
      stats: {
        totalOrders,
        todayOrders,
        activeCommerces,
        inactiveCommerces,
        activeClients,
        inactiveClients,
        activeDeliveries,
        inactiveDeliveries,
        totalProducts
      }
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar el dashboard');
    return res.redirect('/');
  }
};

const listClients = async (req, res) => {
  try {
    const [clients, orderCounts] = await Promise.all([
      User.find({ role: 'Client' }).sort({ createdAt: -1 }).lean(),
      Order.aggregate([{ $group: { _id: '$client', count: { $sum: 1 } } }])
    ]);

    const countMap = {};
    orderCounts.forEach((item) => {
      countMap[String(item._id)] = item.count;
    });

    const clientsWithCount = clients.map((c) => ({
      ...c,
      orderCount: countMap[String(c._id)] || 0
    }));

    res.render('admin/clients', {
      title: 'Clientes',
      clients: clientsWithCount
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar los clientes');
    return res.redirect('/admin');
  }
};

const listDeliveries = async (req, res) => {
  try {
    const [deliveries, deliveredCounts] = await Promise.all([
      User.find({ role: 'Delivery' }).sort({ createdAt: -1 }).lean(),
      Order.aggregate([
        { $match: { status: 'Completed', delivery: { $ne: null } } },
        { $group: { _id: '$delivery', count: { $sum: 1 } } }
      ])
    ]);

    const countMap = {};
    deliveredCounts.forEach((item) => {
      countMap[String(item._id)] = item.count;
    });

    const deliveriesWithCount = deliveries.map((d) => ({
      ...d,
      deliveredCount: countMap[String(d._id)] || 0
    }));

    res.render('admin/deliveries', {
      title: 'Delivery',
      deliveries: deliveriesWithCount
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar los repartidores');
    return res.redirect('/admin');
  }
};

const listCommerces = async (req, res) => {
  try {
    const [commerces, orderCounts] = await Promise.all([
      Commerce.find().populate('user', 'email isActive').sort({ createdAt: -1 }).lean(),
      Order.aggregate([{ $group: { _id: '$commerce', count: { $sum: 1 } } }])
    ]);

    const countMap = {};
    orderCounts.forEach((item) => {
      countMap[String(item._id)] = item.count;
    });

    const commercesWithCount = commerces.map((c) => ({
      ...c,
      orderCount: countMap[String(c._id)] || 0
    }));

    res.render('admin/commerces', {
      title: 'Comercios',
      commerces: commercesWithCount
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar los comercios');
    return res.redirect('/admin');
  }
};

const toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const redirectBack = req.get('Referrer') || '/admin';

    if (String(id) === String(req.session.user.id)) {
      req.flash('errors', 'No puede cambiar su propio estado');
      return res.redirect(redirectBack);
    }

    const user = await User.findById(id);
    if (!user) {
      req.flash('errors', 'Usuario no encontrado');
      return res.redirect(redirectBack);
    }

    if (user.isDefault) {
      req.flash('errors', 'No se puede modificar el estado del administrador por defecto');
      return res.redirect(redirectBack);
    }

    user.isActive = !user.isActive;
    await user.save();

    req.flash('success', user.isActive ? 'Usuario activado correctamente' : 'Usuario inactivado correctamente');
    return res.redirect(redirectBack);
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al actualizar el estado del usuario');
    return res.redirect(req.get('Referrer') || '/admin');
  }
};

const showConfig = async (req, res) => {
  try {
    const config = await Configuration.findOne({ key: 'ITBIS' }).lean();
    res.render('admin/config', {
      title: 'Configuración',
      itbis: config ? config.value : '18'
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar la configuración');
    return res.redirect('/admin');
  }
};

const showEditConfig = async (req, res) => {
  try {
    const config = await Configuration.findOne({ key: 'ITBIS' }).lean();
    res.render('admin/config-edit', {
      title: 'Editar configuración',
      itbis: config ? config.value : '18'
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar la configuración');
    return res.redirect('/admin/config');
  }
};

const updateConfig = async (req, res) => {
  try {
    await Configuration.findOneAndUpdate(
      { key: 'ITBIS' },
      { value: String(Number(req.body.itbis)) },
      { upsert: true, new: true }
    );

    req.flash('success', 'Configuración actualizada correctamente');
    return res.redirect('/admin/config');
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al actualizar la configuración');
    return res.redirect('/admin/config/edit');
  }
};

module.exports = {
  dashboard,
  listClients,
  listDeliveries,
  listCommerces,
  toggleUserStatus,
  showConfig,
  showEditConfig,
  updateConfig
};
