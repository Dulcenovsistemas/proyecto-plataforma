const express = require('express');
const path = require('path');
require('dotenv').config();

// Configuración de base de datos
const sequelize = require('./config/db');

// Modelos
const Empleado = require('./models/Empleado');
const Archivo = require('./models/Archivo');
const Usuario = require('./models/Usuario');

// Rutas
const empleadosRoutes = require('./routes/empleados');
const vacacionesRoutes = require('./routes/vacaciones');
const usuariosRoutes = require('./routes/usuarios');
const authRoutes = require('./routes/auth'); // ✅ solo aquí

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware para leer JSON y formularios
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rutas API
app.use('/api/empleados', empleadosRoutes);
app.use('/api/vacaciones', vacacionesRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/auth', authRoutes);

// Carpeta para archivos subidos
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Carpeta pública
app.use(express.static(path.join(__dirname, 'public')));

// Relaciones
Empleado.hasMany(Archivo, { as: 'archivos', foreignKey: 'empleadoId' });
Archivo.belongsTo(Empleado, { as: 'empleado', foreignKey: 'empleadoId' });

// Sincronizar base de datos
sequelize.sync({ alter: true })
  .then(() => console.log('✅ Tablas sincronizadas correctamente'))
  .catch(err => console.error('❌ Error al sincronizar tablas:', err));

// Iniciar servidor
app.listen(PORT, () => console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`));
