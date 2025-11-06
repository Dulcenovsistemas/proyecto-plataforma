const express = require('express');
const router = express.Router();
const empleadosController = require('../controllers/empleadosController');
const { verificarToken, soloAdmin } = require('../middlewares/authMiddleware');

// Configurar campos de subida (fotos, archivos)
const upload = empleadosController.upload.fields([
  { name: 'foto', maxCount: 1 },
  { name: 'archivos', maxCount: 10 }
]);

// ================== RUTAS PROTEGIDAS ==================

// 🔸 Obtener todos los empleados (solo requiere estar autenticado)
router.get('/', verificarToken, empleadosController.obtenerEmpleados);

// 🔸 Obtener un empleado por ID (solo requiere estar autenticado)
router.get('/:id', verificarToken, empleadosController.obtenerEmpleado);

// 🔸 Crear empleado (solo admin)
router.post('/', verificarToken, soloAdmin, upload, empleadosController.crearEmpleado);

// 🔸 Actualizar empleado (solo admin)
router.put('/:id', verificarToken, soloAdmin, upload, empleadosController.actualizarEmpleado);

// 🔸 Eliminar empleado (solo admin)
router.delete('/:id', verificarToken, soloAdmin, empleadosController.eliminarEmpleado);

// 🔸 Reportes PDF y Excel (solo admin)
router.get('/reporte/pdf', verificarToken, soloAdmin, empleadosController.generarPDF);
router.get('/reporte/excel', verificarToken, soloAdmin, empleadosController.generarExcel);

module.exports = router;
