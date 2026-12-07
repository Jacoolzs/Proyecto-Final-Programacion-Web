const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const User = require('../models/User');

const home = async (req, res) => {
  try {
    const orders = await Order.find({ delivery: req.session.user.id })
      .populate('commerce', 'name logo')
      .sort({ createdAt: -1 })
      .lean();

    res.render('delivery/home', {
      title: 'Inicio',
      orders
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar los pedidos asignados');
    return res.redirect('/');
  }
};

const orderDetail = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      req.flash('errors', 'Pedido inválido');
      return res.redirect('/delivery');
    }

    const order = await Order.findOne({
      _id: id,
      delivery: req.session.user.id
    })
      .populate('commerce', 'name logo')
      .lean();

    if (!order) {
      req.flash('errors', 'Pedido no encontrado');
      return res.redirect('/delivery');
    }

    res.render('delivery/order-detail', {
      title: 'Detalle del pedido',
      order
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar el pedido');
    return res.redirect('/delivery');
  }
};

const completeOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findOne({
      _id: id,
      delivery: req.session.user.id
    });

    if (!order) {
      req.flash('errors', 'Pedido no encontrado');
      return res.redirect('/delivery');
    }

    if (order.status !== 'InProgress') {
      req.flash('errors', 'Solo se pueden completar pedidos en proceso');
      return res.redirect(`/delivery/orders/${id}`);
    }

    order.status = 'Completed';
    await order.save();
    await User.findByIdAndUpdate(req.session.user.id, { isAvailable: true });

    req.flash('success', 'Pedido completado correctamente');
    return res.redirect(`/delivery/orders/${id}`);
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al completar el pedido');
    return res.redirect(`/delivery/orders/${req.params.id}`);
  }
};

const showProfile = async (req, res) => {
  try {
    const profile = await User.findById(req.session.user.id).lean();
    if (!profile) {
      req.flash('errors', 'Usuario no encontrado');
      return res.redirect('/delivery');
    }

    res.render('delivery/profile', {
      title: 'Mi perfil',
      profile
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar el perfil');
    return res.redirect('/delivery');
  }
};

const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.session.user.id);
    if (!user) {
      if (req.file && req.file.path) fs.unlink(req.file.path, () => {});
      req.flash('errors', 'Usuario no encontrado');
      return res.redirect('/delivery');
    }

    user.firstName = req.body.firstName.trim();
    user.lastName = req.body.lastName.trim();
    user.phone = req.body.phone.trim();

    if (req.file) {
      if (user.profileImage) {
        const oldPath = path.join(__dirname, '../public', user.profileImage);
        fs.unlink(oldPath, () => {});
      }
      user.profileImage = `/uploads/${req.file.filename}`;
    }

    await user.save();
    req.session.user.name = `${user.firstName} ${user.lastName}`.trim();

    req.flash('success', 'Perfil actualizado correctamente');
    return res.redirect('/delivery/profile');
  } catch (error) {
    console.log(error);
    if (req.file && req.file.path) fs.unlink(req.file.path, () => {});
    req.flash('errors', 'Ocurrió un error al actualizar el perfil');
    return res.redirect('/delivery/profile');
  }
};

module.exports = {
  home,
  orderDetail,
  completeOrder,
  showProfile,
  updateProfile
};
