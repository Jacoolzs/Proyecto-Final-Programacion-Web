const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Commerce = require('../models/Commerce');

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

const listProducts = async (req, res) => {
  try {
    const commerceId = await getCommerceId(req);
    const products = await Product.find({ commerce: commerceId })
      .populate('category', 'name')
      .sort({ createdAt: -1 })
      .lean();

    res.render('commerce/products', {
      title: 'Productos',
      products
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar los productos');
    return res.redirect('/commerce');
  }
};

const showCreate = async (req, res) => {
  try {
    const commerceId = await getCommerceId(req);
    const categories = await Category.find({ commerce: commerceId })
      .sort({ name: 1 })
      .lean();

    res.render('commerce/product-form', {
      title: 'Crear producto',
      isEdit: false,
      categories
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar el formulario');
    return res.redirect('/commerce/products');
  }
};

const create = async (req, res) => {
  try {
    const commerceId = await getCommerceId(req);
    const category = await Category.findOne({
      _id: req.body.category,
      commerce: commerceId
    }).lean();

    if (!category) {
      removeUploadedFile(req.file);
      req.flash('old', req.body);
      req.flash('errors', 'La categoría seleccionada no es válida');
      return res.redirect('/commerce/products/create');
    }

    await Product.create({
      name: req.body.name.trim(),
      description: req.body.description.trim(),
      price: Number(req.body.price),
      image: `/uploads/${req.file.filename}`,
      category: category._id,
      commerce: commerceId
    });

    req.flash('success', 'Producto creado correctamente');
    return res.redirect('/commerce/products');
  } catch (error) {
    console.log(error);
    removeUploadedFile(req.file);
    req.flash('errors', 'Ocurrió un error al crear el producto');
    return res.redirect('/commerce/products/create');
  }
};

const showEdit = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      req.flash('errors', 'Producto inválido');
      return res.redirect('/commerce/products');
    }

    const commerceId = await getCommerceId(req);
    const product = await Product.findOne({
      _id: id,
      commerce: commerceId
    }).lean();

    if (!product) {
      req.flash('errors', 'Producto no encontrado');
      return res.redirect('/commerce/products');
    }

    const categories = await Category.find({ commerce: commerceId })
      .sort({ name: 1 })
      .lean();

    res.render('commerce/product-form', {
      title: 'Editar producto',
      isEdit: true,
      product,
      categories
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar el producto');
    return res.redirect('/commerce/products');
  }
};

const update = async (req, res) => {
  try {
    const commerceId = await getCommerceId(req);
    const product = await Product.findOne({
      _id: req.params.id,
      commerce: commerceId
    });

    if (!product) {
      removeUploadedFile(req.file);
      req.flash('errors', 'Producto no encontrado');
      return res.redirect('/commerce/products');
    }

    const category = await Category.findOne({
      _id: req.body.category,
      commerce: commerceId
    }).lean();

    if (!category) {
      removeUploadedFile(req.file);
      req.flash('old', req.body);
      req.flash('errors', 'La categoría seleccionada no es válida');
      return res.redirect(`/commerce/products/edit/${req.params.id}`);
    }

    product.name = req.body.name.trim();
    product.description = req.body.description.trim();
    product.price = Number(req.body.price);
    product.category = category._id;

    if (req.file) {
      if (product.image) {
        const oldPath = path.join(__dirname, '../public', product.image);
        fs.unlink(oldPath, () => {});
      }
      product.image = `/uploads/${req.file.filename}`;
    }

    await product.save();
    req.flash('success', 'Producto actualizado correctamente');
    return res.redirect('/commerce/products');
  } catch (error) {
    console.log(error);
    removeUploadedFile(req.file);
    req.flash('errors', 'Ocurrió un error al actualizar el producto');
    return res.redirect('/commerce/products');
  }
};

const showDelete = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      req.flash('errors', 'Producto inválido');
      return res.redirect('/commerce/products');
    }

    const commerceId = await getCommerceId(req);
    const product = await Product.findOne({
      _id: id,
      commerce: commerceId
    })
      .populate('category', 'name')
      .lean();

    if (!product) {
      req.flash('errors', 'Producto no encontrado');
      return res.redirect('/commerce/products');
    }

    res.render('commerce/product-delete', {
      title: 'Eliminar producto',
      product
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar el producto');
    return res.redirect('/commerce/products');
  }
};

const remove = async (req, res) => {
  try {
    const commerceId = await getCommerceId(req);
    const deleted = await Product.findOneAndDelete({
      _id: req.params.id,
      commerce: commerceId
    });

    if (!deleted) {
      req.flash('errors', 'Producto no encontrado');
      return res.redirect('/commerce/products');
    }

    req.flash('success', 'Producto eliminado correctamente');
    return res.redirect('/commerce/products');
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al eliminar el producto');
    return res.redirect('/commerce/products');
  }
};

module.exports = {
  listProducts,
  showCreate,
  create,
  showEdit,
  update,
  showDelete,
  remove
};
