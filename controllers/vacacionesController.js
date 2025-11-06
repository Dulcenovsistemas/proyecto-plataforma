// controllers/vacacionesController.js
const Vacacion = require('../models/Vacacion');
const Empleado = require('../models/Empleado');
const { Op } = require('sequelize');

// ================================
// 📅 Calcular antigüedad y días disponibles
// ================================
function calcularAntiguedadYVacaciones(fechaIngreso) {
  const hoy = new Date();
  const ingreso = new Date(fechaIngreso);

  let años = hoy.getFullYear() - ingreso.getFullYear();
  let meses = hoy.getMonth() - ingreso.getMonth();
  let dias = hoy.getDate() - ingreso.getDate();

  if (dias < 0) {
    meses -= 1;
    dias += new Date(hoy.getFullYear(), hoy.getMonth(), 0).getDate();
  }
  if (meses < 0) {
    años -= 1;
    meses += 12;
  }

  let diasTotales = calcularDiasVacaciones(años);

  return {
    antiguedad: `${años} años, ${meses} meses, ${dias} días`,
    diasTotales
  };
}

// ================================
// 📅 Calcular días de vacaciones según antigüedad
// ================================
function calcularDiasVacaciones(anios) {
  if (anios === 0) return 12;
  if (anios === 1) return 14;
  if (anios === 2) return 16;
  if (anios === 3) return 18;
  if (anios === 4) return 20;
  if (anios >= 5 && anios <= 10) return 22;
  if (anios >= 11 && anios <= 15) return 24;
  if (anios >= 16 && anios <= 20) return 26;
  if (anios >= 21 && anios <= 25) return 28;
  if (anios >= 26 && anios <= 30) return 30;
  if (anios >= 31 && anios <= 35) return 32;
  return 12;
}

// ================================
// 📋 Obtener listado de empleados con sus vacaciones
// ================================
exports.obtenerVacaciones = async (req, res) => {
  try {
    const empleados = await Empleado.findAll({
      include: [{ model: Vacacion, as: 'vacaciones' }]
    });

    const data = empleados.map(emp => {
      const { antiguedad, diasTotales } = calcularAntiguedadYVacaciones(emp.fecha_ingreso);
      const diasTomados = emp.vacaciones?.reduce((acc, v) => acc + v.dias_totales, 0) || 0;
      const diasDisponibles = Math.max(diasTotales - diasTomados, 0);

      const ultimaVac = emp.vacaciones?.sort(
        (a, b) => new Date(b.fecha_inicio) - new Date(a.fecha_inicio)
      )[0];

      const proximasVac = new Date();
      proximasVac.setFullYear(proximasVac.getFullYear() + 1);

      return {
        id: emp.id,
        nombre: `${emp.nombre} ${emp.apellido_paterno} ${emp.apellido_materno}`,
        antiguedad,
        dias_disponibles: diasDisponibles,
        proximas_vacaciones: proximasVac.toISOString().split('T')[0],
        ultimas_vacaciones: ultimaVac ? ultimaVac.fecha_inicio : null
      };
    });

    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al obtener vacaciones' });
  }
};

// ================================
// 📆 Programar nueva vacación (solo admin)
// ================================
exports.programarVacacion = async (req, res) => {
  try {
    // 🔒 Validar que sea administrador
    if (!req.session?.usuario || req.session.usuario.rol !== 'admin') {
      return res.status(403).json({ error: 'Solo los administradores pueden programar vacaciones.' });
    }

    const { empleado_id, fecha_inicio, fecha_fin, dias_totales } = req.body;

    // Validar que existan datos
    if (!empleado_id || !fecha_inicio || !fecha_fin || !dias_totales) {
      return res.status(400).json({ error: 'Faltan datos obligatorios.' });
    }

    // Buscar empleado
    const emp = await Empleado.findByPk(empleado_id, {
      include: [{ model: Vacacion, as: 'vacaciones' }]
    });

    if (!emp) return res.status(404).json({ error: 'Empleado no encontrado.' });

    const hoy = new Date();
    const fechaIngreso = new Date(emp.fecha_ingreso);
    let años = hoy.getFullYear() - fechaIngreso.getFullYear();
    if (
      hoy.getMonth() < fechaIngreso.getMonth() ||
      (hoy.getMonth() === fechaIngreso.getMonth() && hoy.getDate() < fechaIngreso.getDate())
    ) {
      años--;
    }

    const diasVacAnuales = calcularDiasVacaciones(años);
    const diasTomados = emp.vacaciones
      .filter(v => v.estado === 'Tomada' || v.estado === 'Programada')
      .reduce((acc, v) => acc + v.dias_totales, 0);

    const diasRestantes = Math.max(0, diasVacAnuales - diasTomados);

    if (dias_totales > diasRestantes) {
      return res.status(400).json({
        error: `No se pueden programar más de ${diasRestantes} días disponibles.`
      });
    }

    const nuevaVacacion = await Vacacion.create({
      empleado_id,
      fecha_inicio,
      fecha_fin,
      dias_totales,
      estado: 'Programada'
    });

    res.json({
      mensaje: 'Vacación programada correctamente',
      vacacion: nuevaVacacion
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al programar vacación' });
  }
};

// ================================
// 🗓️ Obtener vacaciones tomadas de un empleado
// ================================
exports.vacacionesTomadas = async (req, res) => {
  try {
    const empleadoId = req.params.id;

    const vacaciones = await Vacacion.findAll({
      where: { empleado_id: empleadoId },
      order: [['fecha_inicio', 'DESC']]
    });

    res.json(vacaciones);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al obtener vacaciones tomadas' });
  }
};
