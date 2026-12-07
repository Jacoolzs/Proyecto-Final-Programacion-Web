const mongoose = require('mongoose');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Commerce = require('../models/Commerce');

const getCommerceId = async (req) => {
  if (req.session.user.commerceId) {
    return req.session.user.commerceId;
  }
  const commerce = await Commerce.findOne({ user: req.session.user.id }).select('_id').lean();
  return commerce ? commerce._id : null;
};

const listCategories = async (req, res) => {
  try {
    const commerceId = await getCommerceId(req);
    const categories = await Category.find({ commerce: commerceId })
      .sort({ createdAt: -1 })
      .lean();

    const products = await Product.find({ commerce: commerceId }).select('category').lean();
    const countMap = {};
    products.forEach((p) => {
      const catId = String(p.category);
      countMap[catId] = (countMap[catId] || 0) + 1;
    });

    const categoriesWithCount = categories.map((cat) => ({
      ...cat,
      productCount: countMap[String(cat._id)] || 0
    }));

    res.render('commerce/categories', {
      title: 'Categorías',
      categories: categoriesWithCount
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar las categorías');
    return res.redirect('/commerce');
  }
};

const showCreate = (req, res) => {
  res.render('commerce/category-form', {
    title: 'Crear categoría',
    isEdit: false
  });
};

const create = async (req, res) => {
  try {
    const commerceId = await getCommerceId(req);
    await Category.create({
      commerce: commerceId,
      name: req.body.name.trim(),
      description: req.body.description.trim()
    });

    req.flash('success', 'Categoría creada correctamente');
    return res.redirect('/commerce/categories');
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al crear la categoría');
    return res.redirect('/commerce/categories/create');
  }
};

const showEdit = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      req.flash('errors', 'Categoría inválida');
      return res.redirect('/commerce/categories');
    }

    const commerceId = await getCommerceId(req);
    const category = await Category.findOne({
      _id: id,
      commerce: commerceId
    }).lean();

    if (!category) {
      req.flash('errors', 'Categoría no encontrada');
      return res.redirect('/commerce/categories');
    }

    res.render('commerce/category-form', {
      title: 'Editar categoría',
      isEdit: true,
      category
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar la categoría');
    return res.redirect('/commerce/categories');
  }
};

const update = async (req, res) => {
  try {
    const commerceId = await getCommerceId(req);
    const category = await Category.findOneAndUpdate(
      { _id: req.params.id, commerce: commerceId },
      {
        name: req.body.name.trim(),
        description: req.body.description.trim()
      },
      { new: true }
    );

    if (!category) {
      req.flash('errors', 'Categoría no encontrada');
      return res.redirect('/commerce/categories');
    }

    req.flash('success', 'Categoría actualizada correctamente');
    return res.redirect('/commerce/categories');
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al actualizar la categoría');
    return res.redirect('/commerce/categories');
  }
};

const showDelete = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      req.flash('errors', 'Categoría inválida');
      return res.redirect('/commerce/categories');
    }

    const commerceId = await getCommerceId(req);
    const category = await Category.findOne({
      _id: id,
      commerce: commerceId
    }).lean();

    if (!category) {
      req.flash('errors', 'Categoría no encontrada');
      return res.redirect('/commerce/categories');
    }

    res.render('commerce/category-delete', {
      title: 'Eliminar categoría',
      category
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar la categoría');
    return res.redirect('/commerce/categories');
  }
};

const remove = async (req, res) => {
  try {
    const commerceId = await getCommerceId(req);
    const deleted = await Category.findOneAndDelete({
      _id: req.params.id,
      commerce: commerceId
    });

    if (!deleted) {
      req.flash('errors', 'Categoría no encontrada');
      return res.redirect('/commerce/categories');
    }

    // Eliminar tambien los productos asociados a la categoria
    await Product.deleteMany({
      category: req.params.id,
      commerce: commerceId
    });

    req.flash('success', 'Categoría eliminada correctamente');
    return res.redirect('/commerce/categories');
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al eliminar la categoría');
    return res.redirect('/commerce/categories');
  }
};

module.exports = {
  listCategories,
  showCreate,
  create,
  showEdit,
  update,
  showDelete,
  remove
};
