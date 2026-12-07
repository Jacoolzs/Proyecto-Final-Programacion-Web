const fs = require('fs');
const User = require('../models/User');
const Commerce = require('../models/Commerce');

const deleteUploadedFiles = (req) => {
  if (!req.files) return;
  const files = Object.values(req.files).flat();
  files.forEach((f) => {
    if (f && f.path) fs.unlink(f.path, () => {});
  });
};

const buildProfileResponse = (user, commerce = null) => {
  const profile = {
    id: user._id,
    firstName: user.firstName,
    lastName: user.lastName,
    userName: user.userName,
    email: user.email,
    phone: user.phone,
    profileImage: user.profileImage,
    role: user.role,
    isActive: user.isActive,
  };

  if (user.role === 'Delivery') {
    profile.isAvailable = user.isAvailable;
  }

  if (user.role === 'Commerce' && commerce) {
    profile.commerce = {
      id: commerce._id,
      name: commerce.name,
      description: commerce.description,
      phone: commerce.phone,
      logo: commerce.logo,
      openingTime: commerce.openingTime,
      closingTime: commerce.closingTime,
      commerceType: commerce.commerceType,
    };
  }

  return profile;
};

const getMe = async (req, res) => {
  try {
    let commerce = null;
    if (req.user.role === 'Commerce') {
      commerce = await Commerce.findOne({ user: req.user._id }).populate(
        'commerceType',
        'name icon'
      );
    }

    return res.status(200).json(buildProfileResponse(req.user, commerce));
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const updateMe = async (req, res) => {
  try {
    if (req.user.isDefault) {
      deleteUploadedFiles(req);
      return res.status(403).json({
        message: 'El administrador por defecto no puede modificarse',
      });
    }

    if (req.user.role === 'Commerce') {
      const { email, phone, openingTime, closingTime } = req.body;
      const normalizedEmail = email.toLowerCase();

      const emailInUse = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: req.user._id },
      });

      if (emailInUse) {
        deleteUploadedFiles(req);
        return res.status(409).json({ message: 'El correo ya esta en uso' });
      }

      const commerce = await Commerce.findOne({ user: req.user._id });
      if (!commerce) {
        deleteUploadedFiles(req);
        return res.status(404).json({ message: 'Comercio no encontrado' });
      }

      const logoFile = req.files?.logo?.[0] || req.files?.profileImage?.[0];

      req.user.email = normalizedEmail;
      req.user.phone = phone;
      commerce.phone = phone;
      commerce.openingTime = openingTime;
      commerce.closingTime = closingTime;

      if (logoFile) {
        const logoPath = `/uploads/${logoFile.filename}`;
        req.user.profileImage = logoPath;
        commerce.logo = logoPath;
      }

      await req.user.save();
      await commerce.save();
      await commerce.populate('commerceType', 'name icon');

      return res.status(200).json(buildProfileResponse(req.user, commerce));
    }

    const { firstName, lastName, phone } = req.body;
    const imageFile = req.files?.profileImage?.[0] || req.files?.logo?.[0];

    req.user.firstName = firstName;
    req.user.lastName = lastName;
    req.user.phone = phone;

    if (imageFile) {
      req.user.profileImage = `/uploads/${imageFile.filename}`;
    }

    await req.user.save();

    return res.status(200).json(buildProfileResponse(req.user));
  } catch (error) {
    deleteUploadedFiles(req);
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

module.exports = { getMe, updateMe };
