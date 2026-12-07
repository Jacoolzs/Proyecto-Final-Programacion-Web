const Order = require('../models/Order');
const Address = require('../models/Address');
const Product = require('../models/Product');
const Commerce = require('../models/Commerce');
const Configuration = require('../models/Configuration');
const User = require('../models/User');
const { getPagination } = require('../utils/pagination');

const formatOrderListItem = (order) => ({
  id: order._id,
  status: order.status,
  commerce: order.commerce
    ? {
        id: order.commerce._id,
        name: order.commerce.name,
        logo: order.commerce.logo,
      }
    : null,
  total: order.total,
  productsCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
  createdAt: order.createdAt,
});

const formatOrderDetail = (order) => ({
  id: order._id,
  status: order.status,
  createdAt: order.createdAt,
  commerce: order.commerce
    ? {
        id: order.commerce._id,
        name: order.commerce.name,
        logo: order.commerce.logo,
      }
    : null,
  items: order.items.map((item) => ({
    productId: item.product,
    name: item.name,
    image: item.image,
    price: item.price,
    quantity: item.quantity,
  })),
  subtotal: order.subtotal,
  itbisPercentage: order.itbisPercentage,
  itbisAmount: order.itbisAmount,
  total: order.total,
});

const createOrder = async (req, res) => {
  try {
    const { addressId, items } = req.body;

    const address = await Address.findOne({
      _id: addressId,
      client: req.user._id,
    });
    if (!address) {
      return res.status(404).json({ message: 'Direccion no encontrada' });
    }

    const uniqueProductIds = [...new Set(items.map((i) => i.productId))];
    const products = await Product.find({
      _id: { $in: uniqueProductIds },
      isActive: true,
    });

    if (products.length !== uniqueProductIds.length) {
      return res.status(404).json({
        message: 'Uno o mas productos no existen o estan inactivos',
      });
    }

    const commerceIds = [...new Set(products.map((p) => p.commerce.toString()))];
    if (commerceIds.length !== 1) {
      return res.status(400).json({
        message: 'Todos los productos deben pertenecer al mismo comercio',
      });
    }

    const commerce = await Commerce.findById(commerceIds[0]).populate(
      'user',
      'isActive'
    );
    if (!commerce || !commerce.user) {
      return res.status(404).json({ message: 'Comercio no encontrado' });
    }
    if (!commerce.user.isActive) {
      return res.status(400).json({ message: 'El comercio no esta activo' });
    }

    const productMap = new Map(products.map((p) => [p._id.toString(), p]));
    let rawSubtotal = 0;
    const orderItems = items.map((item) => {
      const product = productMap.get(item.productId);
      const quantity = Number(item.quantity);
      rawSubtotal += product.price * quantity;
      return {
        product: product._id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity,
      };
    });

    const itbisConfig = await Configuration.findOne({ key: 'ITBIS' });
    const itbisPercentage = itbisConfig ? Number(itbisConfig.value) : 18;
    const subtotal = Number(rawSubtotal.toFixed(2));
    const itbisAmount = Number(((subtotal * itbisPercentage) / 100).toFixed(2));
    const total = Number((subtotal + itbisAmount).toFixed(2));

    const order = await Order.create({
      client: req.user._id,
      commerce: commerce._id,
      address: address._id,
      items: orderItems,
      subtotal,
      itbisPercentage,
      itbisAmount,
      total,
      status: 'Pending',
    });

    return res.status(201).json({
      id: order._id,
      status: order.status,
      commerceId: order.commerce,
      clientId: order.client,
      addressId: order.address,
      subtotal: order.subtotal,
      itbisPercentage: order.itbisPercentage,
      itbisAmount: order.itbisAmount,
      total: order.total,
      createdAt: order.createdAt,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const { page, pageSize, skip, sort } = getPagination(
      req.query,
      ['createdAt', 'total', 'status'],
      'createdAt'
    );

    const filter = { client: req.user._id };
    if (req.query.status) {
      filter.status = req.query.status;
    }

    const [orders, totalItems] = await Promise.all([
      Order.find(filter)
        .populate('commerce', 'name logo')
        .sort(sort)
        .skip(skip)
        .limit(pageSize),
      Order.countDocuments(filter),
    ]);

    return res.status(200).json({
      data: orders.map(formatOrderListItem),
      page,
      pageSize,
      totalItems,
      totalPages: Math.ceil(totalItems / pageSize),
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const getMyOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      client: req.user._id,
    }).populate('commerce', 'name logo');

    if (!order) {
      return res.status(404).json({ message: 'Pedido no encontrado' });
    }

    return res.status(200).json(formatOrderDetail(order));
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const getCommerceOrders = async (req, res) => {
  try {
    const commerce = await Commerce.findOne({ user: req.user._id });
    if (!commerce) {
      return res.status(404).json({ message: 'Comercio no encontrado' });
    }

    const { page, pageSize, skip, sort } = getPagination(
      req.query,
      ['createdAt', 'total', 'status'],
      'createdAt'
    );

    const filter = { commerce: commerce._id };
    if (req.query.status) {
      filter.status = req.query.status;
    }

    const [orders, totalItems] = await Promise.all([
      Order.find(filter)
        .populate('commerce', 'name logo')
        .sort(sort)
        .skip(skip)
        .limit(pageSize),
      Order.countDocuments(filter),
    ]);

    return res.status(200).json({
      data: orders.map(formatOrderListItem),
      page,
      pageSize,
      totalItems,
      totalPages: Math.ceil(totalItems / pageSize),
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const getCommerceOrderById = async (req, res) => {
  try {
    const commerce = await Commerce.findOne({ user: req.user._id });
    if (!commerce) {
      return res.status(404).json({ message: 'Comercio no encontrado' });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      commerce: commerce._id,
    })
      .populate('commerce', 'name logo')
      .populate('delivery', 'firstName lastName phone');

    if (!order) {
      return res.status(404).json({ message: 'Pedido no encontrado' });
    }

    const response = formatOrderDetail(order);
    response.canAssignDelivery = order.status === 'Pending';
    response.delivery = order.delivery
      ? {
          id: order.delivery._id,
          firstName: order.delivery.firstName,
          lastName: order.delivery.lastName,
          phone: order.delivery.phone,
        }
      : null;

    return res.status(200).json(response);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const assignDelivery = async (req, res) => {
  try {
    const commerce = await Commerce.findOne({ user: req.user._id });
    if (!commerce) {
      return res.status(404).json({ message: 'Comercio no encontrado' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Pedido no encontrado' });
    }

    if (order.commerce.toString() !== commerce._id.toString()) {
      return res.status(403).json({ message: 'No tiene permisos para este pedido' });
    }

    if (order.status !== 'Pending') {
      return res.status(400).json({
        message: 'Solo se puede asignar delivery a pedidos en estado Pending',
      });
    }

    // Buscar y ocupar un delivery disponible de forma atomica
    const delivery = await User.findOneAndUpdate(
      { role: 'Delivery', isActive: true, isAvailable: true },
      { isAvailable: false },
      { sort: { createdAt: 1 }, new: true }
    );

    if (!delivery) {
      return res.status(409).json({
        message: 'No hay delivery disponible en este momento, intente mas tarde',
      });
    }

    order.delivery = delivery._id;
    order.status = 'InProgress';
    await order.save();

    return res.status(200).json({
      id: order._id,
      status: order.status,
      commerceId: order.commerce,
      clientId: order.client,
      addressId: order.address,
      delivery: {
        id: delivery._id,
        firstName: delivery.firstName,
        lastName: delivery.lastName,
        phone: delivery.phone,
      },
      subtotal: order.subtotal,
      itbisPercentage: order.itbisPercentage,
      itbisAmount: order.itbisAmount,
      total: order.total,
      createdAt: order.createdAt,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const getDeliveryOrders = async (req, res) => {
  try {
    const { page, pageSize, skip, sort } = getPagination(
      req.query,
      ['createdAt', 'total', 'status'],
      'createdAt'
    );

    const filter = { delivery: req.user._id };
    if (req.query.status) {
      filter.status = req.query.status;
    }

    const [orders, totalItems] = await Promise.all([
      Order.find(filter)
        .populate('commerce', 'name logo')
        .sort(sort)
        .skip(skip)
        .limit(pageSize),
      Order.countDocuments(filter),
    ]);

    return res.status(200).json({
      data: orders.map(formatOrderListItem),
      page,
      pageSize,
      totalItems,
      totalPages: Math.ceil(totalItems / pageSize),
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const getDeliveryOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      delivery: req.user._id,
    })
      .populate('commerce', 'name logo')
      .populate('address', 'label street sector city reference');

    if (!order) {
      return res.status(404).json({ message: 'Pedido no encontrado' });
    }

    const response = formatOrderDetail(order);
    if (order.status === 'InProgress' && order.address) {
      response.address = {
        label: order.address.label,
        street: order.address.street,
        sector: order.address.sector,
        city: order.address.city,
        reference: order.address.reference,
      };
    }

    return res.status(200).json(response);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const completeOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Pedido no encontrado' });
    }

    if (!order.delivery || order.delivery.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'No tiene permisos para este pedido' });
    }

    if (order.status !== 'InProgress') {
      return res.status(400).json({
        message: 'Solo se pueden completar pedidos en estado InProgress',
      });
    }

    order.status = 'Completed';
    await order.save();

    await User.findByIdAndUpdate(req.user._id, { isAvailable: true });

    return res.status(200).json({
      id: order._id,
      status: order.status,
      commerceId: order.commerce,
      clientId: order.client,
      addressId: order.address,
      deliveryId: order.delivery,
      subtotal: order.subtotal,
      itbisPercentage: order.itbisPercentage,
      itbisAmount: order.itbisAmount,
      total: order.total,
      createdAt: order.createdAt,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getMyOrderById,
  getCommerceOrders,
  getCommerceOrderById,
  assignDelivery,
  getDeliveryOrders,
  getDeliveryOrderById,
  completeOrder,
};
