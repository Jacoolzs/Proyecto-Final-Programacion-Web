const fs = require('fs');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Commerce = require('../models/Commerce');
const CommerceType = require('../models/CommerceType');
const { sendMail } = require('../config/mailer');
const { getHomeByRole } = require('../middlewares/auth');

const removeUploadedFile = (file) => {
  if (file && file.path) {
    fs.unlink(file.path, () => {});
  }
};

const showLogin = (req, res) => {
  res.render('auth/login', { title: 'Iniciar sesión' });
};

const login = async (req, res) => {
  try {
    const { userNameOrEmail, password } = req.body;

    const user = await User.findOne({
      $or: [
        { userName: userNameOrEmail.trim() },
        { email: userNameOrEmail.trim().toLowerCase() }
      ]
    });

    if (!user) {
      req.flash('errors', 'Usuario o contraseña incorrectos');
      return res.redirect('/');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      req.flash('errors', 'Usuario o contraseña incorrectos');
      return res.redirect('/');
    }

    if (!user.isActive) {
      req.flash('errors', 'Su cuenta está inactiva, revise su correo o contacte a un administrador');
      return res.redirect('/');
    }

    const sessionUser = {
      id: user._id.toString(),
      userName: user.userName,
      role: user.role,
      name: `${user.firstName} ${user.lastName}`.trim()
    };

    if (user.role === 'Commerce') {
      const commerce = await Commerce.findOne({ user: user._id });
      if (commerce) {
        sessionUser.commerceId = commerce._id.toString();
        sessionUser.name = commerce.name;
      }
    }

    req.session.user = sessionUser;
    return res.redirect(getHomeByRole(user.role));
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al iniciar sesión');
    return res.redirect('/');
  }
};

const showRegister = (req, res) => {
  res.render('auth/register', { title: 'Registro de usuario' });
};

const register = async (req, res) => {
  try {
    const { firstName, lastName, phone, email, userName, role, password } = req.body;
    const cleanEmail = email.trim().toLowerCase();
    const cleanUserName = userName.trim();

    const existingUser = await User.findOne({
      $or: [{ userName: cleanUserName }, { email: cleanEmail }]
    });

    if (existingUser) {
      removeUploadedFile(req.file);
      const oldData = { ...req.body };
      delete oldData.password;
      delete oldData.confirmPassword;
      req.flash('old', oldData);

      if (existingUser.userName === cleanUserName) {
        req.flash('errors', 'El nombre de usuario ya está en uso');
      } else {
        req.flash('errors', 'El correo electrónico ya está registrado');
      }
      return res.redirect('/register');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const activationToken = crypto.randomBytes(32).toString('hex');

    await User.create({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: phone.trim(),
      email: cleanEmail,
      userName: cleanUserName,
      profileImage: `/uploads/${req.file.filename}`,
      role,
      password: hashedPassword,
      isActive: false,
      activationToken
    });

    const activationLink = `${process.env.APP_URL}/activate/${activationToken}`;
    await sendMail(
      cleanEmail,
      'Activa tu cuenta en AppCenar',
      `<p>Hola ${firstName.trim()},</p>
       <p>Gracias por registrarte en AppCenar. Haz clic en el siguiente enlace para activar tu cuenta:</p>
       <p><a href="${activationLink}">${activationLink}</a></p>`
    );

    req.flash('success', 'Registro exitoso. Revise su correo para activar su cuenta.');
    return res.redirect('/');
  } catch (error) {
    console.log(error);
    removeUploadedFile(req.file);
    req.flash('errors', 'Ocurrió un error al registrar la cuenta');
    return res.redirect('/register');
  }
};

const showRegisterCommerce = async (req, res) => {
  try {
    const commerceTypes = await CommerceType.find().sort({ name: 1 }).lean();
    res.render('auth/register-commerce', {
      title: 'Registro de comercio',
      commerceTypes
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar el formulario');
    return res.redirect('/');
  }
};

const registerCommerce = async (req, res) => {
  try {
    const {
      name,
      userName,
      phone,
      email,
      openingTime,
      closingTime,
      commerceType,
      password
    } = req.body;

    const cleanEmail = email.trim().toLowerCase();
    const cleanUserName = userName.trim();

    const existingUser = await User.findOne({
      $or: [{ userName: cleanUserName }, { email: cleanEmail }]
    });

    if (existingUser) {
      removeUploadedFile(req.file);
      const oldData = { ...req.body };
      delete oldData.password;
      delete oldData.confirmPassword;
      req.flash('old', oldData);

      if (existingUser.userName === cleanUserName) {
        req.flash('errors', 'El nombre de usuario ya está en uso');
      } else {
        req.flash('errors', 'El correo electrónico ya está registrado');
      }
      return res.redirect('/register-commerce');
    }

    const typeExists = await CommerceType.findById(commerceType);
    if (!typeExists) {
      removeUploadedFile(req.file);
      req.flash('errors', 'El tipo de comercio seleccionado no es válido');
      return res.redirect('/register-commerce');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const activationToken = crypto.randomBytes(32).toString('hex');
    const logoPath = `/uploads/${req.file.filename}`;

    const user = await User.create({
      firstName: name.trim(),
      lastName: '',
      userName: cleanUserName,
      phone: phone.trim(),
      email: cleanEmail,
      profileImage: logoPath,
      role: 'Commerce',
      password: hashedPassword,
      isActive: false,
      activationToken
    });

    await Commerce.create({
      user: user._id,
      name: name.trim(),
      phone: phone.trim(),
      logo: logoPath,
      openingTime,
      closingTime,
      commerceType
    });

    const activationLink = `${process.env.APP_URL}/activate/${activationToken}`;
    await sendMail(
      cleanEmail,
      'Activa tu comercio en AppCenar',
      `<p>Hola ${name.trim()},</p>
       <p>Tu comercio ha sido registrado en AppCenar. Haz clic en el siguiente enlace para activar tu cuenta:</p>
       <p><a href="${activationLink}">${activationLink}</a></p>`
    );

    req.flash('success', 'Comercio registrado. Revise su correo para activar su cuenta.');
    return res.redirect('/');
  } catch (error) {
    console.log(error);
    removeUploadedFile(req.file);
    req.flash('errors', 'Ocurrió un error al registrar el comercio');
    return res.redirect('/register-commerce');
  }
};

const activate = async (req, res) => {
  try {
    const user = await User.findOne({ activationToken: req.params.token });
    if (!user) {
      req.flash('errors', 'El enlace de activación no es válido');
      return res.redirect('/');
    }

    user.isActive = true;
    user.activationToken = null;
    await user.save();

    req.flash('success', 'Cuenta activada');
    return res.redirect('/');
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al activar la cuenta');
    return res.redirect('/');
  }
};

const showForgotPassword = (req, res) => {
  res.render('auth/forgot-password', { title: 'Recuperar contraseña' });
};

const forgotPassword = async (req, res) => {
  try {
    const { userNameOrEmail } = req.body;
    const user = await User.findOne({
      $or: [
        { userName: userNameOrEmail.trim() },
        { email: userNameOrEmail.trim().toLowerCase() }
      ]
    });

    if (user) {
      const resetToken = crypto.randomBytes(32).toString('hex');
      user.resetToken = resetToken;
      user.resetTokenExpires = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();

      const resetLink = `${process.env.APP_URL}/reset-password/${resetToken}`;
      await sendMail(
        user.email,
        'Restablecer contraseña - AppCenar',
        `<p>Hola ${user.firstName},</p>
         <p>Haz clic en el siguiente enlace para restablecer tu contraseña (válido por 1 hora):</p>
         <p><a href="${resetLink}">${resetLink}</a></p>`
      );
    }

    req.flash('success', 'Si el usuario o correo existe, recibirá un enlace para restablecer su contraseña.');
    return res.redirect('/');
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al procesar la solicitud');
    return res.redirect('/forgot-password');
  }
};

const showResetPassword = async (req, res) => {
  try {
    const user = await User.findOne({
      resetToken: req.params.token,
      resetTokenExpires: { $gt: new Date() }
    });

    if (!user) {
      req.flash('errors', 'El enlace para restablecer la contraseña no es válido o ha expirado');
      return res.redirect('/');
    }

    res.render('auth/reset-password', {
      title: 'Restablecer contraseña',
      token: req.params.token
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al validar el enlace');
    return res.redirect('/');
  }
};

const resetPassword = async (req, res) => {
  try {
    const user = await User.findOne({
      resetToken: req.params.token,
      resetTokenExpires: { $gt: new Date() }
    });

    if (!user) {
      req.flash('errors', 'El enlace para restablecer la contraseña no es válido o ha expirado');
      return res.redirect('/');
    }

    user.password = await bcrypt.hash(req.body.password, 10);
    user.resetToken = null;
    user.resetTokenExpires = null;
    await user.save();

    req.flash('success', 'Contraseña actualizada correctamente');
    return res.redirect('/');
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al restablecer la contraseña');
    return res.redirect('/');
  }
};

const logout = (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
};

module.exports = {
  showLogin,
  login,
  showRegister,
  register,
  showRegisterCommerce,
  registerCommerce,
  activate,
  showForgotPassword,
  forgotPassword,
  showResetPassword,
  resetPassword,
  logout
};
