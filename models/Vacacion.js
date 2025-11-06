const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const Empleado = require('./Empleado');

const Vacacion = sequelize.define('Vacacion', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  empleado_id: {   // coincide con tu tabla
    type: DataTypes.INTEGER,
    allowNull: false
  },
  fecha_inicio: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  fecha_fin: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  dias_totales: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  estado: {
    type: DataTypes.ENUM('Programada','Tomada','Cancelada'),
    defaultValue: 'Programada'
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'vacaciones',
  timestamps: false
});

// Relaciones
Empleado.hasMany(Vacacion, { foreignKey: 'empleado_id', as: 'vacaciones' });
Vacacion.belongsTo(Empleado, { foreignKey: 'empleado_id', as: 'empleado' });

module.exports = Vacacion;
