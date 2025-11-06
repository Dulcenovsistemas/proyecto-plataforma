const Usuario = require('../models/Usuario');
const bcrypt = require('bcrypt');

// ==========================
// 📋 Obtener todos los usuarios
// ==========================
exports.obtenerUsuarios = async (req, res) => {
  try {
    // Si el usuario NO es admin, solo puede ver su propio perfil
    if (req.usuario.rol !== 'admin') {
      const usuario = await Usuario.findByPk(req.usuario.id, {
        attributes: ['id', 'nombre', 'correo', 'rol']
      });
      return res.json([usuario]); // devolvemos en array para que el frontend no truene
    }

    // Si es admin, obtiene todos
    const usuarios = await Usuario.findAll({
      attributes: ['id', 'nombre', 'correo', 'rol']
    });
    res.json(usuarios);
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    res.status(500).json({ error: 'Error al obtener usuarios' });
  }
};

// ==========================
// 🧑 Crear nuevo usuario (solo admin)
// ==========================
exports.crearUsuario = async (req, res) => {
  try {
    const { nombre, correo, contraseña, rol } = req.body;

    // Validar datos mínimos
    if (!nombre || !correo || !contraseña) {
      return res.status(400).json({ error: 'Faltan campos obligatorios' });
    }

    // Validar si el correo ya existe
    const existente = await Usuario.findOne({ where: { correo } });
    if (existente) {
      return res.status(400).json({ error: 'El correo ya está registrado' });
    }

    const hash = await bcrypt.hash(contraseña, 10);
    const nuevoUsuario = await Usuario.create({
      nombre,
      correo,
      contraseña: hash,
      rol: rol || 'usuario'
    });

    res.json({ mensaje: 'Usuario creado correctamente', usuario: nuevoUsuario });
  } catch (error) {
    console.error('Error al crear usuario:', error);
    res.status(500).json({ error: 'Error al crear usuario' });
  }
};

// ==========================
// ✏️ Actualizar usuario
// ==========================
exports.actualizarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, correo, contraseña, rol } = req.body;

    const usuario = await Usuario.findByPk(id);
    if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });

    // Validar permisos: si no es admin, solo puede editar su propio perfil
    if (req.usuario.rol !== 'admin' && req.usuario.id !== usuario.id) {
      return res.status(403).json({ error: 'No autorizado' });
    }

    usuario.nombre = nombre || usuario.nombre;
    usuario.correo = correo || usuario.correo;
    if (req.usuario.rol === 'admin' && rol) usuario.rol = rol;

    if (contraseña) {
      usuario.contraseña = await bcrypt.hash(contraseña, 10);
    }

    await usuario.save();
    res.json({ mensaje: 'Usuario actualizado correctamente', usuario });
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    res.status(500).json({ error: 'Error al actualizar usuario' });
  }
};

// ==========================
// 🗑️ Eliminar usuario
// ==========================
exports.eliminarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const usuario = await Usuario.findByPk(id);

    if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });

    // Solo admin puede eliminar
    if (req.usuario.rol !== 'admin') {
      return res.status(403).json({ error: 'No autorizado' });
    }

    await usuario.destroy();
    res.json({ mensaje: 'Usuario eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    res.status(500).json({ error: 'Error al eliminar usuario' });
  }
};
