const Address = require('../models/Address');
const { getPagination } = require('../utils/pagination');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const formatAddress = (address) => ({
  id: address._id,
  label: address.label,
  street: address.street,
  sector: address.sector,
  city: address.city,
  reference: address.reference,
  createdAt: address.createdAt,
});

const getAddresses = async (req, res) => {
  try {
    const { page, pageSize, skip, sort } = getPagination(
      req.query,
      ['label', 'createdAt'],
      'createdAt'
    );

    const filter = { client: req.user._id };
    if (req.query.search) {
      filter.label = { $regex: escapeRegex(req.query.search.trim()), $options: 'i' };
    }

    const [addresses, totalItems] = await Promise.all([
      Address.find(filter).sort(sort).skip(skip).limit(pageSize),
      Address.countDocuments(filter),
    ]);

    return res.status(200).json({
      data: addresses.map(formatAddress),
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

const getAddressById = async (req, res) => {
  try {
    const address = await Address.findOne({
      _id: req.params.id,
      client: req.user._id,
    });

    if (!address) {
      return res.status(404).json({ message: 'Direccion no encontrada' });
    }

    return res.status(200).json(formatAddress(address));
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const createAddress = async (req, res) => {
  try {
    const { label, street, sector, city, reference } = req.body;

    const address = await Address.create({
      client: req.user._id,
      label,
      street,
      sector,
      city,
      reference,
    });

    return res.status(201).json(formatAddress(address));
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const updateAddress = async (req, res) => {
  try {
    const { label, street, sector, city, reference } = req.body;

    const address = await Address.findOneAndUpdate(
      { _id: req.params.id, client: req.user._id },
      { label, street, sector, city, reference },
      { new: true }
    );

    if (!address) {
      return res.status(404).json({ message: 'Direccion no encontrada' });
    }

    return res.status(200).json(formatAddress(address));
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const deleteAddress = async (req, res) => {
  try {
    const address = await Address.findOneAndDelete({
      _id: req.params.id,
      client: req.user._id,
    });

    if (!address) {
      return res.status(404).json({ message: 'Direccion no encontrada' });
    }

    return res.status(204).send();
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

module.exports = {
  getAddresses,
  getAddressById,
  createAddress,
  updateAddress,
  deleteAddress,
};
