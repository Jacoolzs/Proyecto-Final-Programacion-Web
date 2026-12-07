const Category = require('../models/Category');
const Commerce = require('../models/Commerce');
const Product = require('../models/Product');
const { getPagination } = require('../utils/pagination');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getCategories = async (req, res) => {
  try {
    const commerce = await Commerce.findOne({ user: req.user._id });
    if (!commerce) {
      return res.status(404).json({ message: 'Comercio no encontrado' });
    }

    const { page, pageSize, skip, sort } = getPagination(
      req.query,
      ['name', 'createdAt'],
      'createdAt'
    );

    const filter = { commerce: commerce._id };
    if (req.query.search) {
      filter.name = { $regex: escapeRegex(req.query.search.trim()), $options: 'i' };
    }

    const [categories, totalItems] = await Promise.all([
      Category.find(filter).sort(sort).skip(skip).limit(pageSize),
      Category.countDocuments(filter),
    ]);

    const data = await Promise.all(
      categories.map(async (cat) => {
        const productsCount = await Product.countDocuments({ category: cat._id });
        return {
          id: cat._id,
          name: cat.name,
          description: cat.description,
          productsCount,
          createdAt: cat.createdAt,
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

const getCategoryById = async (req, res) => {
  try {
    const commerce = await Commerce.findOne({ user: req.user._id });
    if (!commerce) {
      return res.status(404).json({ message: 'Comercio no encontrado' });
    }

    const category = await Category.findOne({
      _id: req.params.id,
      commerce: commerce._id,
    });
    if (!category) {
      return res.status(404).json({ message: 'Categoria no encontrada' });
    }

    const productsCount = await Product.countDocuments({ category: category._id });

    return res.status(200).json({
      id: category._id,
      name: category.name,
      description: category.description,
      productsCount,
      createdAt: category.createdAt,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const createCategory = async (req, res) => {
  try {
    const commerce = await Commerce.findOne({ user: req.user._id });
    if (!commerce) {
      return res.status(404).json({ message: 'Comercio no encontrado' });
    }

    const { name, description } = req.body;
    const category = await Category.create({
      name,
      description,
      commerce: commerce._id,
    });

    return res.status(201).json({
      id: category._id,
      name: category.name,
      description: category.description,
      productsCount: 0,
      createdAt: category.createdAt,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const updateCategory = async (req, res) => {
  try {
    const commerce = await Commerce.findOne({ user: req.user._id });
    if (!commerce) {
      return res.status(404).json({ message: 'Comercio no encontrado' });
    }

    const { name, description } = req.body;
    const category = await Category.findOneAndUpdate(
      { _id: req.params.id, commerce: commerce._id },
      { name, description },
      { new: true }
    );

    if (!category) {
      return res.status(404).json({ message: 'Categoria no encontrada' });
    }

    const productsCount = await Product.countDocuments({ category: category._id });

    return res.status(200).json({
      id: category._id,
      name: category.name,
      description: category.description,
      productsCount,
      createdAt: category.createdAt,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const commerce = await Commerce.findOne({ user: req.user._id });
    if (!commerce) {
      return res.status(404).json({ message: 'Comercio no encontrado' });
    }

    const category = await Category.findOne({
      _id: req.params.id,
      commerce: commerce._id,
    });
    if (!category) {
      return res.status(404).json({ message: 'Categoria no encontrada' });
    }

    const productsCount = await Product.countDocuments({ category: category._id });
    if (productsCount > 0) {
      return res.status(400).json({
        message: 'No se puede eliminar la categoria porque tiene productos asociados',
      });
    }

    await Category.findByIdAndDelete(category._id);
    return res.status(204).send();
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
