//modelo para la tabla usuarios
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
//Datos que son relevantes al usuario
const Usuario = sequelize.define('Usuario', {
  nombre: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true, 
  },
  email: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
  },
  contraseña: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  rol: {
    type: DataTypes.STRING,
    defaultValue: 'usuario'  // Rol por defecto es 'usuario'
  },
  avatarUrl: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
});

// El hash de la contraseña no sale nunca en una respuesta, aunque se envíe el modelo entero.
Usuario.prototype.toJSON = function () {
  const { contraseña, ...datos } = this.get();
  return datos;
};

module.exports = Usuario;
