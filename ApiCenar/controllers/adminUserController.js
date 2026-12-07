const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Commerce = require('../models/Commerce');
const Order = require('../models/Order');
const { getPagination } = require('../utils/pagination');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const formatAdminResponse = (user) => ({
  id: user._id,
  firstName: user.firstName,
  lastName: user.lastName,
  userName: user.userName,
  email: user.email,
  phone: user.phone,
  isActive: user.isActive,
  isDefault: user.isDefault,
});

const getClients = async (req, res) => {
  try {
    const { page, pageSize, skip, sort } = getPagination(
      req.query,
      ['firstName', 'lastName', 'email', 'createdAt'],
      'createdAt'
    );

    const filter = { role: 'Client' };
    if (req.query.isActive !== undefined) {
      filter.isActive = req.query.isActive === 'true';
    }
    if (req.query.search) {
      const regex = { $regex: escapeRegex(req.query.search.trim()), $options: 'i' };
      filter.$or = [
        { firstName: regex },
        { lastName: regex },
        { email: regex },
        { userName: regex },
      ];
    }

    const [users, totalItems] = await Promise.all([
      User.find(filter).select('-password').sort(sort).skip(skip).limit(pageSize),
      User.countDocuments(filter),
    ]);

    const data = await Promise.all(
      users.map(async (u) => {
        const ordersCount = await Order.countDocuments({ client: u._id });
        return {
          id: u._id,
          firstName: u.firstName,
          lastName: u.lastName,
          phone: u.phone,
          email: u.email,
          isActive: u.isActive,
          ordersCount,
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

const getDeliveries = async (req, res) => {
  try {
    const { page, pageSize, skip, sort } = getPagination(
      req.query,
      ['firstName', 'lastName', 'email', 'createdAt'],
      'createdAt'
    );

    const filter = { role: 'Delivery' };
    if (req.query.isActive !== undefined) {
      filter.isActive = req.query.isActive === 'true';
    }
    if (req.query.search) {
      const regex = { $regex: escapeRegex(req.query.search.trim()), $options: 'i' };
      filter.$or = [
        { firstName: regex },
        { lastName: regex },
        { email: regex },
        { userName: regex },
      ];
    }

    const [users, totalItems] = await Promise.all([
      User.find(filter).select('-password').sort(sort).skip(skip).limit(pageSize),
      User.countDocuments(filter),
    ]);

    const data = await Promise.all(
      users.map(async (u) => {
        const deliveredOrdersCount = await Order.countDocuments({
          delivery: u._id,
          status: 'Completed',
        });
        return {
          id: u._id,
          firstName: u.firstName,
          lastName: u.lastName,
          phone: u.phone,
          email: u.email,
          isActive: u.isActive,
          isAvailable: u.isAvailable,
          deliveredOrdersCount,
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

const getCommerces = async (req, res) => {
  try {
    const { page, pageSize, skip, sort } = getPagination(
      req.query,
      ['name', 'createdAt'],
      'createdAt'
    );

    const userFilter = { role: 'Commerce' };
    if (req.query.isActive !== undefined) {
      userFilter.isActive = req.query.isActive === 'true';
    }

    const users = await User.find(userFilter).select('_id email userName isActive');
    const userIds = users.map((u) => u._id);

    const commerceFilter = { user: { $in: userIds } };
    if (req.query.search) {
      const searchPattern = new RegExp(escapeRegex(req.query.search.trim()), 'i');
      const matchedUserIds = users
        .filter((u) => searchPattern.test(u.email) || searchPattern.test(u.userName))
        .map((u) => u._id);

      commerceFilter.$or = [
        { name: { $regex: searchPattern } },
        { user: { $in: matchedUserIds } },
      ];
    }

    const [commerces, totalItems] = await Promise.all([
      Commerce.find(commerceFilter)
        .populate('user', 'email isActive')
        .sort(sort)
        .skip(skip)
        .limit(pageSize),
      Commerce.countDocuments(commerceFilter),
    ]);

    const data = await Promise.all(
      commerces.map(async (c) => {
        const ordersCount = await Order.countDocuments({ commerce: c._id });
        return {
          id: c.user._id,
          commerceId: c._id,
          name: c.name,
          logo: c.logo,
          phone: c.phone,
          openingTime: c.openingTime,
          closingTime: c.closingTime,
          email: c.user.email,
          isActive: c.user.isActive,
          ordersCount,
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

const getAdmins = async (req, res) => {
  try {
    const { page, pageSize, skip, sort } = getPagination(
      req.query,
      ['firstName', 'lastName', 'userName', 'email', 'createdAt'],
      'createdAt'
    );

    const filter = { role: 'Admin' };
    if (req.query.isActive !== undefined) {
      filter.isActive = req.query.isActive === 'true';
    }
    if (req.query.search) {
      const regex = { $regex: escapeRegex(req.query.search.trim()), $options: 'i' };
      filter.$or = [
        { firstName: regex },
        { lastName: regex },
        { userName: regex },
        { email: regex },
      ];
    }

    const [admins, totalItems] = await Promise.all([
      User.find(filter).select('-password').sort(sort).skip(skip).limit(pageSize),
      User.countDocuments(filter),
    ]);

    return res.status(200).json({
      data: admins.map(formatAdminResponse),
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

const createAdmin = async (req, res) => {
  try {
    const { firstName, lastName, userName, email, password, phone } = req.body;
    const normalizedEmail = email.toLowerCase();

    const existing = await User.findOne({
      $or: [{ userName }, { email: normalizedEmail }],
    });
    if (existing) {
      return res.status(409).json({
        message: 'El nombre de usuario o correo ya existe',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const admin = await User.create({
      firstName,
      lastName,
      userName,
      email: normalizedEmail,
      password: hashedPassword,
      phone,
      role: 'Admin',
      isActive: true,
      isDefault: false,
    });

    return res.status(201).json(formatAdminResponse(admin));
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const updateAdmin = async (req, res) => {
  try {
    const admin = await User.findOne({ _id: req.params.id, role: 'Admin' });
    if (!admin) {
      return res.status(404).json({ message: 'Administrador no encontrado' });
    }

    if (admin._id.toString() === req.user._id.toString()) {
      return res.status(403).json({
        message: 'No puede modificar su propio usuario',
      });
    }

    if (admin.isDefault) {
      return res.status(403).json({
        message: 'El administrador por defecto no puede modificarse',
      });
    }

    const { firstName, lastName, userName, email, password, phone } = req.body;
    const normalizedEmail = email.toLowerCase();

    const existing = await User.findOne({
      _id: { $ne: admin._id },
      $or: [{ userName }, { email: normalizedEmail }],
    });
    if (existing) {
      return res.status(409).json({
        message: 'El nombre de usuario o correo ya existe',
      });
    }

    admin.firstName = firstName;
    admin.lastName = lastName;
    admin.userName = userName;
    admin.email = normalizedEmail;
    admin.phone = phone;

    if (password) {
      admin.password = await bcrypt.hash(password, 10);
    }

    await admin.save();

    return res.status(200).json(formatAdminResponse(admin));
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const updateUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(403).json({
        message: 'No puede cambiar el estado de su propio usuario',
      });
    }

    if (user.isDefault) {
      return res.status(403).json({
        message: 'El administrador por defecto no puede modificarse',
      });
    }

    user.isActive = req.body.isActive;
    await user.save();

    return res.status(200).json({
      id: user._id,
      userName: user.userName,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

module.exports = {
  getClients,
  getDeliveries,
  getCommerces,
  getAdmins,
  createAdmin,
  updateAdmin,
  updateUserStatus,
};
