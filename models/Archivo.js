const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Archivo = sequelize.define('Archivo', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  nombre_archivo: {
    type: DataTypes.STRING,
    allowNull: false
  },
  ruta_archivo: {
    type: DataTypes.STRING,
    allowNull: false
  },
  empleadoId: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  tableName: 'archivos',
  timestamps: true
});

module.exports = Archivo;
