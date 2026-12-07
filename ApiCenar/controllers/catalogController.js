const User = require('../models/User');
const Commerce = require('../models/Commerce');
const CommerceType = require('../models/CommerceType');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Favorite = require('../models/Favorite');
const { getPagination } = require('../utils/pagination');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getCommerceTypes = async (req, res) => {
  try {
    const { page, pageSize, skip, sort } = getPagination(
      req.query,
      ['name', 'createdAt'],
      'createdAt'
    );

    const filter = { isActive: true };
    if (req.query.search) {
      filter.name = { $regex: escapeRegex(req.query.search.trim()), $options: 'i' };
    }

    const [items, totalItems] = await Promise.all([
      CommerceType.find(filter).sort(sort).skip(skip).limit(pageSize),
      CommerceType.countDocuments(filter),
    ]);

    const data = items.map((item) => ({
      id: item._id,
      name: item.name,
      icon: item.icon,
    }));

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

const getCommerces = async (req, res) => {
  try {
    const { page, pageSize, skip, sort } = getPagination(
      req.query,
      ['name', 'createdAt'],
      'createdAt'
    );

    const activeUsers = await User.find({ role: 'Commerce', isActive: true }).select('_id');
    const activeUserIds = activeUsers.map((u) => u._id);

    const filter = { user: { $in: activeUserIds } };
    if (req.query.commerceTypeId) {
      filter.commerceType = req.query.commerceTypeId;
    }
    if (req.query.search) {
      filter.name = { $regex: escapeRegex(req.query.search.trim()), $options: 'i' };
    }

    const [commerces, totalItems] = await Promise.all([
      Commerce.find(filter)
        .populate('commerceType', 'name')
        .sort(sort)
        .skip(skip)
        .limit(pageSize),
      Commerce.countDocuments(filter),
    ]);

    const commerceIds = commerces.map((c) => c._id);
    const favorites = await Favorite.find({
      client: req.user._id,
      commerce: { $in: commerceIds },
    }).select('commerce');
    const favoriteIds = new Set(favorites.map((f) => f.commerce.toString()));

    const data = commerces.map((c) => ({
      id: c._id,
      name: c.name,
      description: c.description,
      logo: c.logo,
      phone: c.phone,
      openingTime: c.openingTime,
      closingTime: c.closingTime,
      commerceType: c.commerceType
        ? { id: c.commerceType._id, name: c.commerceType.name }
        : null,
      isFavorite: favoriteIds.has(c._id.toString()),
    }));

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

const getCommerceCatalog = async (req, res) => {
  try {
    const commerce = await Commerce.findById(req.params.commerceId).populate(
      'user',
      'isActive'
    );

    if (!commerce || !commerce.user || !commerce.user.isActive) {
      return res.status(404).json({ message: 'Comercio no encontrado' });
    }

    const [categories, products] = await Promise.all([
      Category.find({ commerce: commerce._id }).sort({ createdAt: 1 }),
      Product.find({ commerce: commerce._id, isActive: true }).sort({ createdAt: 1 }),
    ]);

    const productsByCategory = {};
    products.forEach((p) => {
      const catId = p.category.toString();
      if (!productsByCategory[catId]) {
        productsByCategory[catId] = [];
      }
      productsByCategory[catId].push({
        id: p._id,
        name: p.name,
        description: p.description,
        price: p.price,
        image: p.image,
      });
    });

    const formattedCategories = categories.map((cat) => ({
      id: cat._id,
      name: cat.name,
      description: cat.description,
      products: productsByCategory[cat._id.toString()] || [],
    }));

    return res.status(200).json({
      commerce: {
        id: commerce._id,
        name: commerce.name,
        logo: commerce.logo,
      },
      categories: formattedCategories,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

module.exports = {
  getCommerceTypes,
  getCommerces,
  getCommerceCatalog,
};
