const Configuration = require('../models/Configuration');
const { getPagination } = require('../utils/pagination');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getConfigurations = async (req, res) => {
  try {
    const { page, pageSize, skip, sort } = getPagination(
      req.query,
      ['key', 'createdAt'],
      'createdAt'
    );

    const filter = {};
    if (req.query.search) {
      filter.key = { $regex: escapeRegex(req.query.search.trim()), $options: 'i' };
    }

    const [configs, totalItems] = await Promise.all([
      Configuration.find(filter).sort(sort).skip(skip).limit(pageSize),
      Configuration.countDocuments(filter),
    ]);

    const data = configs.map((c) => ({
      id: c._id,
      key: c.key,
      value: c.value,
      description: c.description,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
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

const getConfigurationByKey = async (req, res) => {
  try {
    const config = await Configuration.findOne({ key: req.params.key });
    if (!config) {
      return res.status(404).json({ message: 'Configuracion no encontrada' });
    }

    return res.status(200).json({
      id: config._id,
      key: config.key,
      value: config.value,
      description: config.description,
      createdAt: config.createdAt,
      updatedAt: config.updatedAt,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const updateConfiguration = async (req, res) => {
  try {
    const config = await Configuration.findOne({ key: req.params.key });
    if (!config) {
      return res.status(404).json({ message: 'Configuracion no encontrada' });
    }

    const rawValue = String(req.body.value).trim();
    if (config.key === 'ITBIS') {
      const numericValue = Number(rawValue);
      if (
        rawValue === '' ||
        Number.isNaN(numericValue) ||
        numericValue < 0 ||
        numericValue > 100
      ) {
        return res.status(400).json({
          message: 'El valor de ITBIS debe ser un numero entre 0 y 100',
        });
      }
    }

    config.value = rawValue;
    await config.save();

    return res.status(200).json({
      id: config._id,
      key: config.key,
      value: config.value,
      description: config.description,
      updatedAt: config.updatedAt,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

module.exports = {
  getConfigurations,
  getConfigurationByKey,
  updateConfiguration,
};
