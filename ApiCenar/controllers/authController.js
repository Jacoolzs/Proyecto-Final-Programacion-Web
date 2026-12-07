const fs = require('fs');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('../models/User');
const Commerce = require('../models/Commerce');
const CommerceType = require('../models/CommerceType');
const { sendMail } = require('../config/mailer');

const deleteUploadedFile = (file) => {
  if (file && file.path) {
    fs.unlink(file.path, () => {});
  }
};

const sendActivationEmail = async (email, token) => {
  const confirmUrl = `${process.env.APP_URL}/api/auth/confirm-email`;
  const html = `
    <h2>Bienvenido a ApiCenar</h2>
    <p>Para activar su cuenta realice una peticion <strong>POST</strong> a:</p>
    <p><code>${confirmUrl}</code></p>
    <p>Enviando en el cuerpo JSON el siguiente token:</p>
    <p><strong>${token}</strong></p>
    <p>Este token expira en 24 horas.</p>
  `;
  await sendMail(email, 'Activacion de cuenta - ApiCenar', html);
};

const login = async (req, res) => {
  try {
    const { userNameOrEmail, password } = req.body;

    const user = await User.findOne({
      $or: [
        { userName: userNameOrEmail },
        { email: userNameOrEmail.toLowerCase() },
      ],
    });

    if (!user) {
      return res.status(401).json({ message: 'Credenciales incorrectas' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Credenciales incorrectas' });
    }

    if (!user.isActive) {
      return res.status(401).json({
        message: 'Su cuenta esta inactiva, revise su correo o contacte a un administrador',
      });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '2h' }
    );

    const decoded = jwt.decode(token);
    const expiresAt = new Date(decoded.exp * 1000).toISOString();

    return res.status(200).json({
      token,
      expiresAt,
      user: {
        id: user._id,
        userName: user.userName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const registerClientOrDelivery = async (req, res, role) => {
  try {
    const { firstName, lastName, userName, email, password, phone } = req.body;
    const normalizedEmail = email.toLowerCase();

    const existingUser = await User.findOne({
      $or: [{ userName }, { email: normalizedEmail }],
    });

    if (existingUser) {
      deleteUploadedFile(req.file);
      return res.status(409).json({ message: 'El nombre de usuario o correo ya existe' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const activationToken = crypto.randomBytes(32).toString('hex');
    const activationTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const profileImage = `/uploads/${req.file.filename}`;

    const userData = {
      firstName,
      lastName,
      userName,
      email: normalizedEmail,
      password: hashedPassword,
      phone,
      profileImage,
      role,
      isActive: false,
      activationToken,
      activationTokenExpires,
    };

    if (role === 'Delivery') {
      userData.isAvailable = true;
    }

    const user = await User.create(userData);
    await sendActivationEmail(user.email, activationToken);

    const userResponse = {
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

    if (role === 'Delivery') {
      userResponse.isAvailable = user.isAvailable;
    }

    return res.status(201).json({
      message: 'Cuenta registrada. Revise su correo para activarla',
      user: userResponse,
    });
  } catch (error) {
    deleteUploadedFile(req.file);
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const registerClient = (req, res) => registerClientOrDelivery(req, res, 'Client');

const registerDelivery = (req, res) => registerClientOrDelivery(req, res, 'Delivery');

const registerCommerce = async (req, res) => {
  let createdUserId = null;
  try {
    const {
      userName,
      email,
      password,
      name,
      description,
      phone,
      openingTime,
      closingTime,
      commerceTypeId,
    } = req.body;

    const commerceType = await CommerceType.findOne({
      _id: commerceTypeId,
      isActive: true,
    });

    if (!commerceType) {
      deleteUploadedFile(req.file);
      return res.status(400).json({ message: 'El tipo de comercio no existe o esta inactivo' });
    }

    const normalizedEmail = email.toLowerCase();
    const existingUser = await User.findOne({
      $or: [{ userName }, { email: normalizedEmail }],
    });

    if (existingUser) {
      deleteUploadedFile(req.file);
      return res.status(409).json({ message: 'El nombre de usuario o correo ya existe' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const activationToken = crypto.randomBytes(32).toString('hex');
    const activationTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const logoPath = `/uploads/${req.file.filename}`;

    const user = await User.create({
      firstName: name,
      lastName: '',
      userName,
      email: normalizedEmail,
      password: hashedPassword,
      phone,
      profileImage: logoPath,
      role: 'Commerce',
      isActive: false,
      activationToken,
      activationTokenExpires,
    });
    createdUserId = user._id;

    const commerce = await Commerce.create({
      user: user._id,
      name,
      description: description || '',
      phone,
      logo: logoPath,
      openingTime,
      closingTime,
      commerceType: commerceType._id,
    });

    await sendActivationEmail(user.email, activationToken);

    return res.status(201).json({
      message: 'Comercio registrado. Revise su correo para activar su cuenta',
      user: {
        id: user._id,
        firstName: user.firstName,
        userName: user.userName,
        email: user.email,
        phone: user.phone,
        profileImage: user.profileImage,
        role: user.role,
        isActive: user.isActive,
      },
      commerce: {
        id: commerce._id,
        name: commerce.name,
        description: commerce.description,
        phone: commerce.phone,
        logo: commerce.logo,
        openingTime: commerce.openingTime,
        closingTime: commerce.closingTime,
        commerceType: commerce.commerceType,
      },
    });
  } catch (error) {
    // Limpiar usuario huerfano si fallo al crear el comercio
    if (createdUserId) {
      await User.findByIdAndDelete(createdUserId).catch(() => {});
    }
    deleteUploadedFile(req.file);
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const confirmEmail = async (req, res) => {
  try {
    const { token } = req.body;

    const user = await User.findOne({ activationToken: token });
    if (!user) {
      return res.status(404).json({ message: 'Token de activacion no encontrado' });
    }

    if (!user.activationTokenExpires || user.activationTokenExpires < new Date()) {
      return res.status(400).json({ message: 'El token de activacion ha expirado' });
    }

    user.isActive = true;
    user.activationToken = null;
    user.activationTokenExpires = null;
    await user.save();

    return res.status(200).json({ message: 'Cuenta activada correctamente' });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { userNameOrEmail } = req.body;

    const user = await User.findOne({
      $or: [
        { userName: userNameOrEmail },
        { email: userNameOrEmail.toLowerCase() },
      ],
    });

    if (user) {
      const resetToken = crypto.randomBytes(32).toString('hex');
      user.resetToken = resetToken;
      user.resetTokenExpires = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();

      const html = `
        <h2>Restablecer contrasena - ApiCenar</h2>
        <p>Utilice el siguiente token para restablecer su contrasena:</p>
        <p><strong>${resetToken}</strong></p>
        <p>Este token expira en 1 hora.</p>
      `;
      await sendMail(user.email, 'Restablecer contrasena - ApiCenar', html);
    }

    return res.status(200).json({
      message: 'Si el usuario existe, se enviara un correo con el token para restablecer la contrasena',
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    const user = await User.findOne({
      resetToken: token,
      resetTokenExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({ message: 'Token invalido o expirado' });
    }

    user.password = await bcrypt.hash(password, 10);
    user.resetToken = null;
    user.resetTokenExpires = null;
    await user.save();

    return res.status(200).json({ message: 'Contrasena actualizada correctamente' });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

module.exports = {
  login,
  registerClient,
  registerDelivery,
  registerCommerce,
  confirmEmail,
  forgotPassword,
  resetPassword,
};
