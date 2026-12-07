const bcrypt = require('bcryptjs');
const Role = require('../models/Role');
const User = require('../models/User');
const Configuration = require('../models/Configuration');

const runSeed = async () => {
  const roles = ['Admin', 'Client', 'Delivery', 'Commerce'];
  for (const name of roles) {
    const exists = await Role.findOne({ name });
    if (!exists) {
      await Role.create({ name });
    }
  }

  const adminExists = await User.findOne({ isDefault: true });
  if (!adminExists) {
    const hashedPassword = await bcrypt.hash('Admin123!', 10);
    await User.create({
      firstName: 'Admin',
      lastName: 'Principal',
      userName: 'admin',
      email: 'admin@apicenar.com',
      password: hashedPassword,
      phone: '8090000000',
      role: 'Admin',
      isActive: true,
      isDefault: true,
    });
  }

  const itbisExists = await Configuration.findOne({ key: 'ITBIS' });
  if (!itbisExists) {
    await Configuration.create({
      key: 'ITBIS',
      value: '18',
      description: 'Porcentaje de ITBIS',
    });
  }
};

module.exports = { runSeed };
