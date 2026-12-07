const fs = require('fs');
const CommerceType = require('../models/CommerceType');
const Commerce = require('../models/Commerce');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Favorite = require('../models/Favorite');
const Order = require('../models/Order');
const User = require('../models/User');
const { getPagination } = require('../utils/pagination');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const deleteUploadedFile = (file) => {
  if (file && file.path) {
    fs.unlink(file.path, () => {});
  }
};

const getCommerceTypes = async (req, res) => {
  try {
    const { page, pageSize, skip, sort } = getPagination(
      req.query,
      ['name', 'createdAt'],
      'createdAt'
    );

    const filter = {};
    if (req.query.isActive !== undefined) {
      filter.isActive = req.query.isActive === 'true';
    }
    if (req.query.search) {
      filter.name = { $regex: escapeRegex(req.query.search.trim()), $options: 'i' };
    }

    const [commerceTypes, totalItems] = await Promise.all([
      CommerceType.find(filter).sort(sort).skip(skip).limit(pageSize),
      CommerceType.countDocuments(filter),
    ]);

    const data = await Promise.all(
      commerceTypes.map(async (ct) => {
        const commercesCount = await Commerce.countDocuments({ commerceType: ct._id });
        return {
          id: ct._id,
          name: ct.name,
          icon: ct.icon,
          isActive: ct.isActive,
          commercesCount,
          createdAt: ct.createdAt,
        };
      })
    );

    return res.status(200).json({
      data,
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

const getCommerceTypeById = async (req, res) => {
  try {
    const commerceType = await CommerceType.findById(req.params.id);
    if (!commerceType) {
      return res.status(404).json({ message: 'Tipo de comercio no encontrado' });
    }

    const commercesCount = await Commerce.countDocuments({
      commerceType: commerceType._id,
    });

    return res.status(200).json({
      id: commerceType._id,
      name: commerceType.name,
      icon: commerceType.icon,
      isActive: commerceType.isActive,
      commercesCount,
      createdAt: commerceType.createdAt,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const createCommerceType = async (req, res) => {
  try {
    const { name, isActive } = req.body;
    const data = {
      name,
      icon: `/uploads/${req.file.filename}`,
    };

    if (isActive !== undefined) {
      data.isActive = isActive === true || isActive === 'true';
    }

    const commerceType = await CommerceType.create(data);

    return res.status(201).json({
      id: commerceType._id,
      name: commerceType.name,
      icon: commerceType.icon,
      isActive: commerceType.isActive,
      commercesCount: 0,
      createdAt: commerceType.createdAt,
    });
  } catch (error) {
    deleteUploadedFile(req.file);
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const updateCommerceType = async (req, res) => {
  try {
    const commerceType = await CommerceType.findById(req.params.id);
    if (!commerceType) {
      deleteUploadedFile(req.file);
      return res.status(404).json({ message: 'Tipo de comercio no encontrado' });
    }

    commerceType.name = req.body.name;
    if (req.body.isActive !== undefined) {
      commerceType.isActive =
        req.body.isActive === true || req.body.isActive === 'true';
    }
    if (req.file) {
      commerceType.icon = `/uploads/${req.file.filename}`;
    }

    await commerceType.save();
    const commercesCount = await Commerce.countDocuments({
      commerceType: commerceType._id,
    });

    return res.status(200).json({
      id: commerceType._id,
      name: commerceType.name,
      icon: commerceType.icon,
      isActive: commerceType.isActive,
      commercesCount,
      createdAt: commerceType.createdAt,
    });
  } catch (error) {
    deleteUploadedFile(req.file);
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const deleteCommerceType = async (req, res) => {
  try {
    const commerceType = await CommerceType.findById(req.params.id);
    if (!commerceType) {
      return res.status(404).json({ message: 'Tipo de comercio no encontrado' });
    }

    // Hard delete en cascada de comercios y sus datos relacionados
    const commerces = await Commerce.find({
      commerceType: commerceType._id,
    }).select('_id user');

    const commerceIds = commerces.map((c) => c._id);
    const userIds = commerces.map((c) => c.user);

    if (commerceIds.length > 0) {
      const inProgressOrders = await Order.find({
        commerce: { $in: commerceIds },
        status: 'InProgress',
        delivery: { $ne: null },
      }).select('delivery');

      const deliveryIds = inProgressOrders.map((o) => o.delivery);
      if (deliveryIds.length > 0) {
        await User.updateMany(
          { _id: { $in: deliveryIds } },
          { isAvailable: true }
        );
      }

      await Order.deleteMany({ commerce: { $in: commerceIds } });
      await Favorite.deleteMany({ commerce: { $in: commerceIds } });
      await Product.deleteMany({ commerce: { $in: commerceIds } });
      await Category.deleteMany({ commerce: { $in: commerceIds } });
      await Commerce.deleteMany({ _id: { $in: commerceIds } });
      await User.deleteMany({ _id: { $in: userIds } });
    }

    await CommerceType.findByIdAndDelete(commerceType._id);
    return res.status(204).send();
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

module.exports = {
  getCommerceTypes,
  getCommerceTypeById,
  createCommerceType,
  updateCommerceType,
  deleteCommerceType,
};
