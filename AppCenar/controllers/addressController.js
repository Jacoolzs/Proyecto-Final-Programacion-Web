const mongoose = require('mongoose');
const Address = require('../models/Address');

const listAddresses = async (req, res) => {
  try {
    const addresses = await Address.find({ client: req.session.user.id })
      .sort({ createdAt: -1 })
      .lean();

    res.render('client/addresses', {
      title: 'Mis direcciones',
      addresses
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar tus direcciones');
    return res.redirect('/client');
  }
};

const showCreate = (req, res) => {
  res.render('client/address-form', {
    title: 'Crear dirección',
    isEdit: false
  });
};

const create = async (req, res) => {
  try {
    await Address.create({
      client: req.session.user.id,
      name: req.body.name.trim(),
      description: req.body.description.trim()
    });

    req.flash('success', 'Dirección creada correctamente');
    return res.redirect('/client/addresses');
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al crear la dirección');
    return res.redirect('/client/addresses/create');
  }
};

const showEdit = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      req.flash('errors', 'Dirección inválida');
      return res.redirect('/client/addresses');
    }

    const address = await Address.findOne({
      _id: id,
      client: req.session.user.id
    }).lean();

    if (!address) {
      req.flash('errors', 'Dirección no encontrada');
      return res.redirect('/client/addresses');
    }

    res.render('client/address-form', {
      title: 'Editar dirección',
      isEdit: true,
      address
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar la dirección');
    return res.redirect('/client/addresses');
  }
};

const update = async (req, res) => {
  try {
    const address = await Address.findOneAndUpdate(
      { _id: req.params.id, client: req.session.user.id },
      {
        name: req.body.name.trim(),
        description: req.body.description.trim()
      },
      { new: true }
    );

    if (!address) {
      req.flash('errors', 'Dirección no encontrada');
      return res.redirect('/client/addresses');
    }

    req.flash('success', 'Dirección actualizada correctamente');
    return res.redirect('/client/addresses');
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al actualizar la dirección');
    return res.redirect('/client/addresses');
  }
};

const showDelete = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      req.flash('errors', 'Dirección inválida');
      return res.redirect('/client/addresses');
    }

    const address = await Address.findOne({
      _id: id,
      client: req.session.user.id
    }).lean();

    if (!address) {
      req.flash('errors', 'Dirección no encontrada');
      return res.redirect('/client/addresses');
    }

    res.render('client/address-delete', {
      title: 'Eliminar dirección',
      address
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar la dirección');
    return res.redirect('/client/addresses');
  }
};

const remove = async (req, res) => {
  try {
    const deleted = await Address.findOneAndDelete({
      _id: req.params.id,
      client: req.session.user.id
    });

    if (!deleted) {
      req.flash('errors', 'Dirección no encontrada');
      return res.redirect('/client/addresses');
    }

    req.flash('success', 'Dirección eliminada correctamente');
    return res.redirect('/client/addresses');
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al eliminar la dirección');
    return res.redirect('/client/addresses');
  }
};

module.exports = {
  listAddresses,
  showCreate,
  create,
  showEdit,
  update,
  showDelete,
  remove
};
