const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const CommerceType = require('../models/CommerceType');
const Commerce = require('../models/Commerce');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Favorite = require('../models/Favorite');
const Address = require('../models/Address');
const Order = require('../models/Order');
const Configuration = require('../models/Configuration');
const User = require('../models/User');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const home = async (req, res) => {
  try {
    const commerceTypes = await CommerceType.find().sort({ name: 1 }).lean();
    res.render('client/home', {
      title: 'Inicio',
      commerceTypes
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar los tipos de comercio');
    return res.redirect('/');
  }
};

const listCommerces = async (req, res) => {
  try {
    const { typeId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(typeId)) {
      req.flash('errors', 'Tipo de comercio inválido');
      return res.redirect('/client');
    }

    const commerceType = await CommerceType.findById(typeId).lean();
    if (!commerceType) {
      req.flash('errors', 'Tipo de comercio no encontrado');
      return res.redirect('/client');
    }

    const search = (req.query.search || '').trim();
    const activeUsers = await User.find({ role: 'Commerce', isActive: true }).select('_id').lean();
    const activeUserIds = activeUsers.map((u) => u._id);

    const filter = {
      commerceType: typeId,
      user: { $in: activeUserIds }
    };
    if (search) {
      filter.name = { $regex: escapeRegex(search), $options: 'i' };
    }

    const commerces = await Commerce.find(filter).sort({ name: 1 }).lean();
    const favorites = await Favorite.find({ client: req.session.user.id }).lean();
    const favoriteIds = new Set(favorites.map((f) => String(f.commerce)));

    const commercesWithFav = commerces.map((c) => ({
      ...c,
      isFavorite: favoriteIds.has(String(c._id))
    }));

    res.render('client/commerces', {
      title: commerceType.name,
      commerceType,
      commerces: commercesWithFav,
      count: commercesWithFav.length,
      search
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar los comercios');
    return res.redirect('/client');
  }
};

const toggleFavorite = async (req, res) => {
  try {
    const { commerceId } = req.params;
    const commerce = await Commerce.findById(commerceId).lean();
    if (!commerce) {
      req.flash('errors', 'Comercio no encontrado');
      return res.redirect(req.get('Referrer') || '/client');
    }

    const existing = await Favorite.findOne({
      client: req.session.user.id,
      commerce: commerceId
    });

    if (existing) {
      await Favorite.deleteOne({ _id: existing._id });
    } else {
      await Favorite.create({
        client: req.session.user.id,
        commerce: commerceId
      });
    }

    return res.redirect(req.get('Referrer') || '/client');
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al actualizar favoritos');
    return res.redirect(req.get('Referrer') || '/client');
  }
};

const catalog = async (req, res) => {
  try {
    const { commerceId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(commerceId)) {
      req.flash('errors', 'Comercio inválido');
      return res.redirect('/client');
    }

    const commerce = await Commerce.findById(commerceId).populate('user', 'isActive').lean();
    if (!commerce || !commerce.user || !commerce.user.isActive) {
      req.flash('errors', 'Comercio no encontrado o inactivo');
      return res.redirect('/client');
    }

    const categories = await Category.find({ commerce: commerceId }).sort({ name: 1 }).lean();
    const products = await Product.find({ commerce: commerceId }).sort({ name: 1 }).lean();

    const cart = req.session.cart;
    let cartItems = [];
    let subtotal = 0;
    const inCartIds = new Set();

    if (cart && String(cart.commerceId) === String(commerceId) && Array.isArray(cart.items) && cart.items.length > 0) {
      cartItems = await Product.find({
        _id: { $in: cart.items },
        commerce: commerceId
      }).lean();

      cartItems.forEach((item) => {
        inCartIds.add(String(item._id));
        subtotal += Number(item.price || 0);
      });
    }

    const groupedCategories = categories
      .map((cat) => {
        const catProducts = products
          .filter((p) => String(p.category) === String(cat._id))
          .map((p) => ({
            ...p,
            inCart: inCartIds.has(String(p._id))
          }));

        return {
          ...cat,
          products: catProducts
        };
      })
      .filter((cat) => cat.products.length > 0);

    res.render('client/catalog', {
      title: commerce.name,
      commerce,
      categories: groupedCategories,
      cartItems,
      subtotal
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar el catálogo');
    return res.redirect('/client');
  }
};

const addToCart = async (req, res) => {
  try {
    const { productId } = req.params;
    const product = await Product.findById(productId).lean();
    if (!product) {
      req.flash('errors', 'Producto no encontrado');
      return res.redirect(req.get('Referrer') || '/client');
    }

    const commerceId = String(product.commerce);
    const idStr = String(product._id);

    if (!req.session.cart || String(req.session.cart.commerceId) !== commerceId) {
      req.session.cart = {
        commerceId,
        items: [idStr]
      };
    } else if (!req.session.cart.items.includes(idStr)) {
      req.session.cart.items.push(idStr);
    }

    return res.redirect(`/client/catalog/${commerceId}`);
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al agregar el producto');
    return res.redirect(req.get('Referrer') || '/client');
  }
};

const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;
    if (req.session.cart && Array.isArray(req.session.cart.items)) {
      req.session.cart.items = req.session.cart.items.filter((id) => id !== String(productId));
      if (req.session.cart.items.length === 0) {
        req.session.cart = null;
      }
    }

    return res.redirect(req.get('Referrer') || '/client');
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al quitar el producto');
    return res.redirect(req.get('Referrer') || '/client');
  }
};

const checkout = async (req, res) => {
  try {
    const cart = req.session.cart;
    if (!cart || !cart.commerceId || !Array.isArray(cart.items) || cart.items.length === 0) {
      return res.redirect('/client');
    }

    const commerce = await Commerce.findById(cart.commerceId).lean();
    const products = await Product.find({
      _id: { $in: cart.items },
      commerce: cart.commerceId
    }).lean();

    if (!commerce || products.length === 0) {
      req.session.cart = null;
      return res.redirect('/client');
    }

    const itbisConfig = await Configuration.findOne({ key: 'ITBIS' }).lean();
    const itbis = itbisConfig ? Number(itbisConfig.value) : 18;
    const subtotal = products.reduce((sum, p) => sum + Number(p.price || 0), 0);
    const itbisAmount = subtotal * (itbis / 100);
    const total = subtotal + itbisAmount;

    const addresses = await Address.find({ client: req.session.user.id }).sort({ createdAt: -1 }).lean();

    res.render('client/checkout', {
      title: 'Confirmar pedido',
      commerce,
      products,
      addresses,
      subtotal,
      itbis,
      itbisAmount,
      total
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar el resumen del pedido');
    return res.redirect('/client');
  }
};

const createOrder = async (req, res) => {
  try {
    const cart = req.session.cart;
    if (!cart || !cart.commerceId || !Array.isArray(cart.items) || cart.items.length === 0) {
      return res.redirect('/client');
    }

    const address = await Address.findOne({
      _id: req.body.addressId,
      client: req.session.user.id
    }).lean();

    if (!address) {
      req.flash('errors', 'La dirección seleccionada no es válida');
      return res.redirect('/client/checkout');
    }

    const commerce = await Commerce.findById(cart.commerceId).lean();
    const products = await Product.find({
      _id: { $in: cart.items },
      commerce: cart.commerceId
    }).lean();

    if (!commerce || products.length === 0) {
      req.session.cart = null;
      req.flash('errors', 'No se pudo procesar el pedido');
      return res.redirect('/client');
    }

    // Recalcular totales en el servidor
    const itbisConfig = await Configuration.findOne({ key: 'ITBIS' }).lean();
    const itbis = itbisConfig ? Number(itbisConfig.value) : 18;
    const subtotal = products.reduce((sum, p) => sum + Number(p.price || 0), 0);
    const itbisAmount = subtotal * (itbis / 100);
    const total = subtotal + itbisAmount;

    const items = products.map((p) => ({
      product: p._id,
      name: p.name,
      price: p.price,
      image: p.image
    }));

    await Order.create({
      client: req.session.user.id,
      commerce: commerce._id,
      address: address._id,
      addressText: `${address.name} - ${address.description}`,
      delivery: null,
      items,
      subtotal,
      itbis,
      itbisAmount,
      total,
      status: 'Pending'
    });

    req.session.cart = null;
    req.flash('success', '¡Pedido realizado con éxito!');
    return res.redirect('/client');
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al crear el pedido');
    return res.redirect('/client/checkout');
  }
};

const showProfile = async (req, res) => {
  try {
    const profile = await User.findById(req.session.user.id).lean();
    if (!profile) {
      req.flash('errors', 'Usuario no encontrado');
      return res.redirect('/client');
    }

    res.render('client/profile', {
      title: 'Mi perfil',
      profile
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar el perfil');
    return res.redirect('/client');
  }
};

const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.session.user.id);
    if (!user) {
      if (req.file && req.file.path) fs.unlink(req.file.path, () => {});
      req.flash('errors', 'Usuario no encontrado');
      return res.redirect('/client');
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
    return res.redirect('/client/profile');
  } catch (error) {
    console.log(error);
    if (req.file && req.file.path) fs.unlink(req.file.path, () => {});
    req.flash('errors', 'Ocurrió un error al actualizar el perfil');
    return res.redirect('/client/profile');
  }
};

const listOrders = async (req, res) => {
  try {
    const orders = await Order.find({ client: req.session.user.id })
      .populate('commerce', 'name logo')
      .sort({ createdAt: -1 })
      .lean();

    res.render('client/orders', {
      title: 'Mis pedidos',
      orders
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar tus pedidos');
    return res.redirect('/client');
  }
};

const orderDetail = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      req.flash('errors', 'Pedido inválido');
      return res.redirect('/client/orders');
    }

    const order = await Order.findOne({
      _id: id,
      client: req.session.user.id
    })
      .populate('commerce', 'name logo')
      .lean();

    if (!order) {
      req.flash('errors', 'Pedido no encontrado');
      return res.redirect('/client/orders');
    }

    res.render('client/order-detail', {
      title: 'Detalle del pedido',
      order
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar el pedido');
    return res.redirect('/client/orders');
  }
};

const listFavorites = async (req, res) => {
  try {
    const favorites = await Favorite.find({ client: req.session.user.id })
      .populate({
        path: 'commerce',
        populate: { path: 'user', select: 'isActive' }
      })
      .sort({ createdAt: -1 })
      .lean();

    const activeFavorites = favorites.filter(
      (f) => f.commerce && f.commerce.user && f.commerce.user.isActive
    );

    res.render('client/favorites', {
      title: 'Mis favoritos',
      favorites: activeFavorites
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar tus favoritos');
    return res.redirect('/client');
  }
};

module.exports = {
  home,
  listCommerces,
  toggleFavorite,
  catalog,
  addToCart,
  removeFromCart,
  checkout,
  createOrder,
  showProfile,
  updateProfile,
  listOrders,
  orderDetail,
  listFavorites
};
