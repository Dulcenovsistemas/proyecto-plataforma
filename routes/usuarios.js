const express = require('express');
const router = express.Router();
const usuariosController = require('../controllers/usuariosController');
const { verificarToken, soloAdmin } = require('../middlewares/authMiddleware');

// ==========================
// 📋 Rutas protegidas con JWT
// ==========================

// Obtener todos los empleados (solo autenticados)
router.get('/', verificarToken, usuariosController.obtenerUsuarios);

// Crear nuevo empleado (solo admin)
router.post('/', verificarToken, soloAdmin, usuariosController.crearUsuario);

// Editar empleado (solo admin)
router.put('/:id', verificarToken, soloAdmin, usuariosController.actualizarUsuario);

// Eliminar empleado (solo admin)
router.delete('/:id', verificarToken, soloAdmin, usuariosController.eliminarUsuario);

// Obtener perfil del usuario autenticado
router.get('/perfil', verificarToken, async (req, res) => {
  try {
    const Usuario = require('../models/Usuario');
    const usuario = await Usuario.findByPk(req.usuario.id, {
      attributes: ['id', 'nombre', 'correo', 'rol']
    });
    if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json(usuario);
  } catch (error) {
    console.error('Error al obtener perfil:', error);
    res.status(500).json({ error: 'Error al obtener perfil' });
  }
});


module.exports = router;
