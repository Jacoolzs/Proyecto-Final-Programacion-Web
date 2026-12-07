const Favorite = require('../models/Favorite');
const Commerce = require('../models/Commerce');
const { getPagination } = require('../utils/pagination');

const getFavorites = async (req, res) => {
  try {
    const { page, pageSize, skip, sort } = getPagination(
      req.query,
      ['createdAt'],
      'createdAt'
    );

    const filter = { client: req.user._id };

    const [favorites, totalItems] = await Promise.all([
      Favorite.find(filter)
        .populate({
          path: 'commerce',
          select: 'name logo commerceType',
          populate: { path: 'commerceType', select: 'name' },
        })
        .sort(sort)
        .skip(skip)
        .limit(pageSize),
      Favorite.countDocuments(filter),
    ]);

    const data = favorites.map((fav) => ({
      id: fav._id,
      commerce: fav.commerce
        ? {
            id: fav.commerce._id,
            name: fav.commerce.name,
            logo: fav.commerce.logo,
            commerceType: fav.commerce.commerceType
              ? {
                  id: fav.commerce.commerceType._id,
                  name: fav.commerce.commerceType.name,
                }
              : null,
          }
        : null,
      createdAt: fav.createdAt,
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

const addFavorite = async (req, res) => {
  try {
    const { commerceId } = req.body;

    const commerce = await Commerce.findById(commerceId).populate(
      'user',
      'isActive'
    );
    if (!commerce || !commerce.user || !commerce.user.isActive) {
      return res.status(404).json({ message: 'Comercio no encontrado' });
    }

    const existing = await Favorite.findOne({
      client: req.user._id,
      commerce: commerceId,
    });
    if (existing) {
      return res.status(409).json({ message: 'El comercio ya esta en favoritos' });
    }

    const favorite = await Favorite.create({
      client: req.user._id,
      commerce: commerce._id,
    });

    return res.status(201).json({
      id: favorite._id,
      commerceId: favorite.commerce,
      clientId: favorite.client,
      createdAt: favorite.createdAt,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const removeFavorite = async (req, res) => {
  try {
    const deleted = await Favorite.findOneAndDelete({
      client: req.user._id,
      commerce: req.params.commerceId,
    });

    if (!deleted) {
      return res.status(404).json({ message: 'Favorito no encontrado' });
    }

    return res.status(204).send();
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

module.exports = {
  getFavorites,
  addFavorite,
  removeFavorite,
};
