const fs = require('fs');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Commerce = require('../models/Commerce');
const { getPagination } = require('../utils/pagination');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const deleteUploadedFile = (file) => {
  if (file && file.path) {
    fs.unlink(file.path, () => {});
  }
};

const formatProduct = (product) => ({
  id: product._id,
  name: product.name,
  description: product.description,
  price: product.price,
  image: product.image,
  isActive: product.isActive,
  category: product.category
    ? {
        id: product.category._id,
        name: product.category.name,
      }
    : null,
  createdAt: product.createdAt,
});

const getProducts = async (req, res) => {
  try {
    const commerce = await Commerce.findOne({ user: req.user._id });
    if (!commerce) {
      return res.status(404).json({ message: 'Comercio no encontrado' });
    }

    const { page, pageSize, skip, sort } = getPagination(
      req.query,
      ['name', 'price', 'createdAt'],
      'createdAt'
    );

    const filter = { commerce: commerce._id };
    if (req.query.search) {
      filter.name = { $regex: escapeRegex(req.query.search.trim()), $options: 'i' };
    }
    if (req.query.categoryId) {
      filter.category = req.query.categoryId;
    }

    const [products, totalItems] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name')
        .sort(sort)
        .skip(skip)
        .limit(pageSize),
      Product.countDocuments(filter),
    ]);

    return res.status(200).json({
      data: products.map(formatProduct),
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

const getProductById = async (req, res) => {
  try {
    const commerce = await Commerce.findOne({ user: req.user._id });
    if (!commerce) {
      return res.status(404).json({ message: 'Comercio no encontrado' });
    }

    const product = await Product.findOne({
      _id: req.params.id,
      commerce: commerce._id,
    }).populate('category', 'name description');

    if (!product) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }

    return res.status(200).json({
      id: product._id,
      name: product.name,
      description: product.description,
      price: product.price,
      image: product.image,
      isActive: product.isActive,
      category: product.category
        ? {
            id: product.category._id,
            name: product.category.name,
            description: product.category.description,
          }
        : null,
      createdAt: product.createdAt,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const createProduct = async (req, res) => {
  try {
    const commerce = await Commerce.findOne({ user: req.user._id });
    if (!commerce) {
      deleteUploadedFile(req.file);
      return res.status(404).json({ message: 'Comercio no encontrado' });
    }

    const { name, description, price, categoryId } = req.body;

    const category = await Category.findOne({
      _id: categoryId,
      commerce: commerce._id,
    });
    if (!category) {
      deleteUploadedFile(req.file);
      return res.status(400).json({
        message: 'La categoria no existe o no pertenece a este comercio',
      });
    }

    const product = await Product.create({
      name,
      description,
      price: Number(price),
      image: `/uploads/${req.file.filename}`,
      category: category._id,
      commerce: commerce._id,
    });

    await product.populate('category', 'name');

    return res.status(201).json(formatProduct(product));
  } catch (error) {
    deleteUploadedFile(req.file);
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const updateProduct = async (req, res) => {
  try {
    const commerce = await Commerce.findOne({ user: req.user._id });
    if (!commerce) {
      deleteUploadedFile(req.file);
      return res.status(404).json({ message: 'Comercio no encontrado' });
    }

    const product = await Product.findOne({
      _id: req.params.id,
      commerce: commerce._id,
    });
    if (!product) {
      deleteUploadedFile(req.file);
      return res.status(404).json({ message: 'Producto no encontrado' });
    }

    const { name, description, price, categoryId } = req.body;

    const category = await Category.findOne({
      _id: categoryId,
      commerce: commerce._id,
    });
    if (!category) {
      deleteUploadedFile(req.file);
      return res.status(400).json({
        message: 'La categoria no existe o no pertenece a este comercio',
      });
    }

    product.name = name;
    product.description = description;
    product.price = Number(price);
    product.category = category._id;

    if (req.file) {
      product.image = `/uploads/${req.file.filename}`;
    }

    await product.save();
    await product.populate('category', 'name');

    return res.status(200).json(formatProduct(product));
  } catch (error) {
    deleteUploadedFile(req.file);
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const commerce = await Commerce.findOne({ user: req.user._id });
    if (!commerce) {
      return res.status(404).json({ message: 'Comercio no encontrado' });
    }

    const product = await Product.findOneAndDelete({
      _id: req.params.id,
      commerce: commerce._id,
    });
    if (!product) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }

    return res.status(204).send();
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
