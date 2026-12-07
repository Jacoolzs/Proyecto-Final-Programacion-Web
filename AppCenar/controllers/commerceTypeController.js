const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const CommerceType = require('../models/CommerceType');
const Commerce = require('../models/Commerce');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Favorite = require('../models/Favorite');
const User = require('../models/User');

const removePublicFile = (relativePath) => {
  if (relativePath && relativePath.startsWith('/uploads/')) {
    const fullPath = path.join(__dirname, '../public', relativePath);
    fs.unlink(fullPath, () => {});
  }
};

const listCommerceTypes = async (req, res) => {
  try {
    const [commerceTypes, commerceCounts] = await Promise.all([
      CommerceType.find().sort({ name: 1 }).lean(),
      Commerce.aggregate([{ $group: { _id: '$commerceType', count: { $sum: 1 } } }])
    ]);

    const countMap = {};
    commerceCounts.forEach((item) => {
      countMap[String(item._id)] = item.count;
    });

    const typesWithCount = commerceTypes.map((t) => ({
      ...t,
      commerceCount: countMap[String(t._id)] || 0
    }));

    res.render('admin/commerce-types', {
      title: 'Tipos de comercio',
      commerceTypes: typesWithCount
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar los tipos de comercio');
    return res.redirect('/admin');
  }
};

const showCreate = (req, res) => {
  res.render('admin/commerce-type-form', {
    title: 'Crear tipo de comercio',
    isEdit: false
  });
};

const create = async (req, res) => {
  try {
    await CommerceType.create({
      name: req.body.name.trim(),
      description: req.body.description.trim(),
      icon: `/uploads/${req.file.filename}`
    });

    req.flash('success', 'Tipo de comercio creado correctamente');
    return res.redirect('/admin/commerce-types');
  } catch (error) {
    console.log(error);
    if (req.file && req.file.path) fs.unlink(req.file.path, () => {});
    req.flash('errors', 'Ocurrió un error al crear el tipo de comercio');
    return res.redirect('/admin/commerce-types/create');
  }
};

const showEdit = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      req.flash('errors', 'Tipo de comercio inválido');
      return res.redirect('/admin/commerce-types');
    }

    const commerceType = await CommerceType.findById(id).lean();
    if (!commerceType) {
      req.flash('errors', 'Tipo de comercio no encontrado');
      return res.redirect('/admin/commerce-types');
    }

    res.render('admin/commerce-type-form', {
      title: 'Editar tipo de comercio',
      isEdit: true,
      commerceType
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar el tipo de comercio');
    return res.redirect('/admin/commerce-types');
  }
};

const update = async (req, res) => {
  try {
    const commerceType = await CommerceType.findById(req.params.id);
    if (!commerceType) {
      if (req.file && req.file.path) fs.unlink(req.file.path, () => {});
      req.flash('errors', 'Tipo de comercio no encontrado');
      return res.redirect('/admin/commerce-types');
    }

    commerceType.name = req.body.name.trim();
    commerceType.description = req.body.description.trim();

    if (req.file) {
      removePublicFile(commerceType.icon);
      commerceType.icon = `/uploads/${req.file.filename}`;
    }

    await commerceType.save();

    req.flash('success', 'Tipo de comercio actualizado correctamente');
    return res.redirect('/admin/commerce-types');
  } catch (error) {
    console.log(error);
    if (req.file && req.file.path) fs.unlink(req.file.path, () => {});
    req.flash('errors', 'Ocurrió un error al actualizar el tipo de comercio');
    return res.redirect('/admin/commerce-types');
  }
};

const showDelete = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      req.flash('errors', 'Tipo de comercio inválido');
      return res.redirect('/admin/commerce-types');
    }

    const commerceType = await CommerceType.findById(id).lean();
    if (!commerceType) {
      req.flash('errors', 'Tipo de comercio no encontrado');
      return res.redirect('/admin/commerce-types');
    }

    res.render('admin/commerce-type-delete', {
      title: 'Eliminar tipo de comercio',
      commerceType
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar el tipo de comercio');
    return res.redirect('/admin/commerce-types');
  }
};

const remove = async (req, res) => {
  try {
    const { id } = req.params;
    const commerceType = await CommerceType.findById(id).lean();
    if (!commerceType) {
      req.flash('errors', 'Tipo de comercio no encontrado');
      return res.redirect('/admin/commerce-types');
    }

    const commerces = await Commerce.find({ commerceType: id }).lean();
    if (commerces.length > 0) {
      const commerceIds = commerces.map((c) => c._id);
      const userIds = commerces.map((c) => c.user);

      // Liberar deliveries que tengan pedidos en progreso en estos comercios
      const inProgressOrders = await Order.find({
        commerce: { $in: commerceIds },
        status: 'InProgress',
        delivery: { $ne: null }
      }).select('delivery').lean();

      const deliveryIds = inProgressOrders.map((o) => o.delivery);
      if (deliveryIds.length > 0) {
        await User.updateMany({ _id: { $in: deliveryIds } }, { isAvailable: true });
      }

      const products = await Product.find({ commerce: { $in: commerceIds } }).select('image').lean();

      await Promise.all([
        Order.deleteMany({ commerce: { $in: commerceIds } }),
        Favorite.deleteMany({ commerce: { $in: commerceIds } }),
        Product.deleteMany({ commerce: { $in: commerceIds } }),
        Category.deleteMany({ commerce: { $in: commerceIds } })
      ]);

      await Commerce.deleteMany({ _id: { $in: commerceIds } });
      await User.deleteMany({ _id: { $in: userIds } });

      products.forEach((p) => removePublicFile(p.image));
      commerces.forEach((c) => removePublicFile(c.logo));
    }

    await CommerceType.findByIdAndDelete(id);
    removePublicFile(commerceType.icon);

    req.flash('success', 'Tipo de comercio y comercios asociados eliminados correctamente');
    return res.redirect('/admin/commerce-types');
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al eliminar el tipo de comercio');
    return res.redirect('/admin/commerce-types');
  }
};

module.exports = {
  listCommerceTypes,
  showCreate,
  create,
  showEdit,
  update,
  showDelete,
  remove
};
