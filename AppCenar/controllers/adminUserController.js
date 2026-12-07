const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');

const listAdmins = async (req, res) => {
  try {
    const admins = await User.find({ role: 'Admin' }).sort({ createdAt: -1 }).lean();
    const currentUserId = String(req.session.user.id);

    const adminsWithFlags = admins.map((a) => ({
      ...a,
      canManage: !a.isDefault && String(a._id) !== currentUserId
    }));

    res.render('admin/admins', {
      title: 'Administradores',
      admins: adminsWithFlags
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar los administradores');
    return res.redirect('/admin');
  }
};

const showCreate = (req, res) => {
  res.render('admin/admin-form', {
    title: 'Crear administrador',
    isEdit: false
  });
};

const create = async (req, res) => {
  try {
    const { firstName, lastName, cedula, email, userName, password } = req.body;
    const cleanEmail = email.trim().toLowerCase();
    const cleanUserName = userName.trim();
    const cleanCedula = cedula.trim();

    const existingUser = await User.findOne({
      $or: [
        { userName: cleanUserName },
        { email: cleanEmail },
        { cedula: cleanCedula }
      ]
    });

    if (existingUser) {
      const oldData = { ...req.body };
      delete oldData.password;
      delete oldData.confirmPassword;
      req.flash('old', oldData);

      if (existingUser.userName === cleanUserName) {
        req.flash('errors', 'El nombre de usuario ya está en uso');
      } else if (existingUser.email === cleanEmail) {
        req.flash('errors', 'El correo electrónico ya está registrado');
      } else {
        req.flash('errors', 'La cédula ya está registrada');
      }
      return res.redirect('/admin/admins/create');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      cedula: cleanCedula,
      email: cleanEmail,
      userName: cleanUserName,
      phone: '0000000000',
      password: hashedPassword,
      role: 'Admin',
      isActive: true
    });

    req.flash('success', 'Administrador creado correctamente');
    return res.redirect('/admin/admins');
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al crear el administrador');
    return res.redirect('/admin/admins/create');
  }
};

const showEdit = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      req.flash('errors', 'Administrador inválido');
      return res.redirect('/admin/admins');
    }

    const adminUser = await User.findOne({ _id: id, role: 'Admin' }).lean();
    if (!adminUser) {
      req.flash('errors', 'Administrador no encontrado');
      return res.redirect('/admin/admins');
    }

    if (adminUser.isDefault || String(adminUser._id) === String(req.session.user.id)) {
      req.flash('errors', 'No tiene permiso para editar este administrador');
      return res.redirect('/admin/admins');
    }

    res.render('admin/admin-form', {
      title: 'Editar administrador',
      isEdit: true,
      adminUser
    });
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al cargar el administrador');
    return res.redirect('/admin/admins');
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    const adminUser = await User.findOne({ _id: id, role: 'Admin' });

    if (!adminUser) {
      req.flash('errors', 'Administrador no encontrado');
      return res.redirect('/admin/admins');
    }

    if (adminUser.isDefault || String(adminUser._id) === String(req.session.user.id)) {
      req.flash('errors', 'No tiene permiso para editar este administrador');
      return res.redirect('/admin/admins');
    }

    const { firstName, lastName, cedula, email, userName, password } = req.body;
    const cleanEmail = email.trim().toLowerCase();
    const cleanUserName = userName.trim();
    const cleanCedula = cedula.trim();

    const existingUser = await User.findOne({
      _id: { $ne: adminUser._id },
      $or: [
        { userName: cleanUserName },
        { email: cleanEmail },
        { cedula: cleanCedula }
      ]
    });

    if (existingUser) {
      const oldData = { ...req.body };
      delete oldData.password;
      delete oldData.confirmPassword;
      req.flash('old', oldData);

      if (existingUser.userName === cleanUserName) {
        req.flash('errors', 'El nombre de usuario ya está en uso');
      } else if (existingUser.email === cleanEmail) {
        req.flash('errors', 'El correo electrónico ya está registrado');
      } else {
        req.flash('errors', 'La cédula ya está registrada');
      }
      return res.redirect(`/admin/admins/edit/${id}`);
    }

    adminUser.firstName = firstName.trim();
    adminUser.lastName = lastName.trim();
    adminUser.cedula = cleanCedula;
    adminUser.email = cleanEmail;
    adminUser.userName = cleanUserName;
    adminUser.password = await bcrypt.hash(password, 10);

    await adminUser.save();

    req.flash('success', 'Administrador actualizado correctamente');
    return res.redirect('/admin/admins');
  } catch (error) {
    console.log(error);
    req.flash('errors', 'Ocurrió un error al actualizar el administrador');
    return res.redirect('/admin/admins');
  }
};

module.exports = {
  listAdmins,
  showCreate,
  create,
  showEdit,
  update
};
