const express = require('express');
const router = express.Router();
const vacacionesController = require('../controllers/vacacionesController');
const { verificarToken, soloAdmin } = require('../middlewares/authMiddleware');

// ==========================
// 📋 Rutas protegidas con JWT
// ==========================

// Obtener todas las vacaciones (solo usuarios autenticados)
router.get('/', verificarToken, vacacionesController.obtenerVacaciones);

// Programar vacaciones (solo admin)
router.post('/', verificarToken, soloAdmin, vacacionesController.programarVacacion);

// Consultar vacaciones tomadas (autenticado)
router.get('/:id/tomadas', verificarToken, vacacionesController.vacacionesTomadas);

module.exports = router;
