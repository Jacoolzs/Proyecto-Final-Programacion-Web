const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Configuration = require('../models/Configuration');

const seed = async () => {
  try {
    // Crear admin por defecto si no existe
    const adminExists = await User.findOne({ isDefault: true });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('Admin123!', 10);
      await User.create({
        firstName: 'Admin',
        lastName: 'Principal',
        userName: 'admin',
        email: 'admin@appcenar.com',
        password: hashedPassword,
        phone: '8090000000',
        cedula: '00000000000',
        role: 'Admin',
        isActive: true,
        isDefault: true
      });
    }

    // Crear configuracion ITBIS si no existe
    const itbisExists = await Configuration.findOne({ key: 'ITBIS' });
    if (!itbisExists) {
      await Configuration.create({
        key: 'ITBIS',
        value: '18'
      });
    }
  } catch (error) {
    console.log('Error ejecutando seed:', error);
  }
};

module.exports = seed;
