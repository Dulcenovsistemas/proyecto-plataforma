// models/Empleado.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Empleado = sequelize.define('Empleado', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  nombre: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  apellido_paterno: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  apellido_materno: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  puesto: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  departamento: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  imss: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  curp: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  rfc: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  fecha_nacimiento: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  fecha_ingreso: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  cuenta_clabe: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  direccion: {
    type: DataTypes.STRING(200),
    allowNull: true
  },
  telefono: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  estatus: {
    type: DataTypes.ENUM('Activo', 'Inactivo'),
    allowNull: true,
    defaultValue: 'Activo'
  },
  foto: { // 👈 nuevo campo agregado
    type: DataTypes.STRING(255),
    allowNull: true, // puede estar vacío
    comment: 'Ruta del archivo de la foto del empleado'
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'empleados',
  timestamps: false // porque ya tienes created_at
});

module.exports = Empleado;
