const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Commerce = require('../models/Commerce');
const Order = require('../models/Order');
const User = require('../models/User');

const removeUploadedFile = (file) => {
  if (file && file.path) {
    fs.unlink(file.path, () => {});
  }
};

const getCommerceId = async (req) => {
  if (req.session.user.commerceId) {
    return req.session.user.commerceId;
  }
  const commerce = await Commerce.findOne({ user: req.session.user.id }).select('_id').lean();
  return commerce ? commerce._id : null;
};

const home = async (req, res) => {
  try {
    const commerceId = await getCommerceId(req);
    const orders = await Order.find({ commerce: commerceId })
      .populate('commerce', 'name logo')
      .sort({ createdAt: -1 })
      .lean();

    res.render('commerce/home', {
      title: 'Inicio',
      orders
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar los pedidos');
    return res.redirect('/');
  }
};

const orderDetail = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      req.flash('errors', 'Pedido inválido');
      return res.redirect('/commerce');
    }

    const commerceId = await getCommerceId(req);
    const order = await Order.findOne({
      _id: id,
      commerce: commerceId
    })
      .populate('commerce', 'name logo')
      .populate('delivery', 'firstName lastName')
      .lean();

    if (!order) {
      req.flash('errors', 'Pedido no encontrado');
      return res.redirect('/commerce');
    }

    res.render('commerce/order-detail', {
      title: 'Detalle del pedido',
      order
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar el pedido');
    return res.redirect('/commerce');
  }
};

const assignDelivery = async (req, res) => {
  let claimedDeliveryId = null;
  try {
    const { id } = req.params;
    const commerceId = await getCommerceId(req);

    const order = await Order.findOne({
      _id: id,
      commerce: commerceId
    });

    if (!order) {
      req.flash('errors', 'Pedido no encontrado');
      return res.redirect('/commerce');
    }

    if (order.status !== 'Pending') {
      req.flash('errors', 'Solo se puede asignar delivery a pedidos pendientes');
      return res.redirect(`/commerce/orders/${id}`);
    }

    // Buscar y ocupar el delivery disponible mas antiguo de forma atomica
    const delivery = await User.findOneAndUpdate(
      { role: 'Delivery', isActive: true, isAvailable: true },
      { isAvailable: false },
      { sort: { createdAt: 1 }, new: true }
    );

    if (!delivery) {
      req.flash('errors', 'No hay delivery disponible en este momento, intente más tarde');
      return res.redirect(`/commerce/orders/${id}`);
    }

    claimedDeliveryId = delivery._id;
    order.delivery = delivery._id;
    order.status = 'InProgress';
    await order.save();

    req.flash('success', 'Delivery asignado correctamente');
    return res.redirect(`/commerce/orders/${id}`);
  } catch (error) {
    console.log(error);
    if (claimedDeliveryId) {
      await User.findByIdAndUpdate(claimedDeliveryId, { isAvailable: true }).catch(() => {});
    }
    req.flash('errors', 'Ocurrió un error al asignar el delivery');
    return res.redirect(`/commerce/orders/${req.params.id}`);
  }
};

const showProfile = async (req, res) => {
  try {
    const commerce = await Commerce.findOne({ user: req.session.user.id }).lean();
    const userProfile = await User.findById(req.session.user.id).lean();

    if (!commerce || !userProfile) {
      req.flash('errors', 'Comercio no encontrado');
      return res.redirect('/commerce');
    }

    res.render('commerce/profile', {
      title: 'Mi perfil',
      commerce,
      userProfile
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar el perfil');
    return res.redirect('/commerce');
  }
};

const updateProfile = async (req, res) => {
  try {
    const cleanEmail = req.body.email.trim().toLowerCase();
    const existingEmail = await User.findOne({
      email: cleanEmail,
      _id: { $ne: req.session.user.id }
    });

    if (existingEmail) {
      removeUploadedFile(req.file);
      req.flash('old', req.body);
      req.flash('errors', 'El correo electrónico ya está registrado');
      return res.redirect('/commerce/profile');
    }

    const user = await User.findById(req.session.user.id);
    const commerce = await Commerce.findOne({ user: req.session.user.id });

    if (!user || !commerce) {
      removeUploadedFile(req.file);
      req.flash('errors', 'Comercio no encontrado');
      return res.redirect('/commerce');
    }

    const cleanPhone = req.body.phone.trim();
    user.email = cleanEmail;
    user.phone = cleanPhone;
    commerce.phone = cleanPhone;
    commerce.openingTime = req.body.openingTime.trim();
    commerce.closingTime = req.body.closingTime.trim();

    if (req.file) {
      if (commerce.logo) {
        const oldPath = path.join(__dirname, '../public', commerce.logo);
        fs.unlink(oldPath, () => {});
      }
      const logoPath = `/uploads/${req.file.filename}`;
      commerce.logo = logoPath;
      user.profileImage = logoPath;
    }

    await user.save();
    await commerce.save();

    req.flash('success', 'Perfil actualizado correctamente');
    return res.redirect('/commerce/profile');
  } catch (error) {
    console.log(error);
    removeUploadedFile(req.file);
    req.flash('errors', 'Ocurrió un error al actualizar el perfil');
    return res.redirect('/commerce/profile');
  }
};

module.exports = {
  home,
  orderDetail,
  assignDelivery,
  showProfile,
  updateProfile
};
