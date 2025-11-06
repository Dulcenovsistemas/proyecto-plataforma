const path = require('path');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');

const fs = require('fs');
const multer = require('multer');
const Empleado = require('../models/Empleado');
const Archivo = require('../models/Archivo');

// --- Configuración de almacenamiento de multer ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../uploads/empleados/');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + file.originalname;
    cb(null, uniqueName);
  }
});

exports.upload = multer({ storage });

// --- Obtener todos los empleados ---
exports.obtenerEmpleados = async (req, res) => {
  try {
    const empleados = await Empleado.findAll({
      include: [{ model: Archivo, as: 'archivos' }]
    });
    res.json(empleados);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al obtener empleados' });
  }
};

// --- Crear nuevo empleado con foto y archivos ---
exports.crearEmpleado = async (req, res) => {
  try {
    // Extraer datos del formulario
    const {
      nombre,
      apellido_paterno,
      apellido_materno,
      puesto,
      departamento,
      imss,
      curp,
      rfc,
      fecha_nacimiento,
      fecha_ingreso,
      cuenta_clabe,
      direccion,
      telefono,
      estatus
    } = req.body;

    // Crear empleado
    const empleado = await Empleado.create({
      nombre,
      apellido_paterno,
      apellido_materno,
      puesto,
      departamento,
      imss,
      curp,
      rfc,
      fecha_nacimiento,
      fecha_ingreso,
      cuenta_clabe,
      direccion,
      telefono,
      estatus: estatus || 'Activo',
      foto: req.files?.foto ? `/uploads/empleados/${req.files.foto[0].filename}` : null
    });

    // Guardar archivos adjuntos (si hay)
    if (req.files?.archivos && req.files.archivos.length > 0) {
      const archivosData = req.files.archivos.map(file => ({
        nombre_archivo: file.originalname,
        ruta_archivo: `/uploads/empleados/${file.filename}`,
        empleadoId: empleado.id
      }));
      await Archivo.bulkCreate(archivosData);
    }

    // Devolver respuesta con empleado creado
    res.json({ mensaje: 'Empleado creado correctamente', empleado });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al crear empleado', detalles: error.message });
  }
};


// --- Actualizar empleado ---
exports.actualizarEmpleado = async (req, res) => {
  try {
    const empleado = await Empleado.findByPk(req.params.id, {
      include: [{ model: Archivo, as: 'archivos' }]
    });

    if (!empleado) return res.status(404).json({ error: 'Empleado no encontrado' });

    // Extraer datos del formulario
    const {
      nombre,
      apellido_paterno,
      apellido_materno,
      puesto,
      departamento,
      imss,
      curp,
      rfc,
      fecha_nacimiento,
      fecha_ingreso,
      cuenta_clabe,
      direccion,
      telefono,
      estatus
    } = req.body;

    const datosActualizados = {
      nombre,
      apellido_paterno,
      apellido_materno,
      puesto,
      departamento,
      imss,
      curp,
      rfc,
      fecha_nacimiento,
      fecha_ingreso,
      cuenta_clabe,
      direccion,
      telefono,
      estatus
    };

    // Si subieron nueva foto
    if (req.files?.foto) {
      // Borrar foto anterior si existe
      if (empleado.foto && fs.existsSync(path.join(__dirname, '..', empleado.foto))) {
        fs.unlinkSync(path.join(__dirname, '..', empleado.foto));
      }
      datosActualizados.foto = `/uploads/empleados/${req.files.foto[0].filename}`;
    }

    // Actualizar datos del empleado
    await empleado.update(datosActualizados);

    // Agregar nuevos archivos (sin borrar los existentes)
    if (req.files?.archivos && req.files.archivos.length > 0) {
      const nuevosArchivos = req.files.archivos.map(file => ({
        nombre_archivo: file.originalname,
        ruta_archivo: `/uploads/empleados/${file.filename}`,
        empleadoId: empleado.id
      }));
      await Archivo.bulkCreate(nuevosArchivos);
    }

    res.json({ mensaje: 'Empleado actualizado correctamente', empleado });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al actualizar empleado', detalles: error.message });
  }
};



// --- Eliminar empleado ---
exports.eliminarEmpleado = async (req, res) => {
  try {
    const empleado = await Empleado.findByPk(req.params.id, {
      include: [{ model: Archivo, as: 'archivos' }]
    });
    if (!empleado) return res.status(404).json({ error: 'Empleado no encontrado' });

    // Borrar foto
    if (empleado.foto && fs.existsSync(path.join(__dirname, '..', empleado.foto))) {
      fs.unlinkSync(path.join(__dirname, '..', empleado.foto));
    }

    // Borrar archivos
    for (const archivo of empleado.archivos) {
      if (fs.existsSync(path.join(__dirname, '..', archivo.ruta_archivo))) {
        fs.unlinkSync(path.join(__dirname, '..', archivo.ruta_archivo));
      }
      await archivo.destroy();
    }

    await empleado.destroy();
    res.json({ mensaje: 'Empleado eliminado correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al eliminar empleado' });
  }
};

// --- Obtener un empleado por ID ---
exports.obtenerEmpleado = async (req, res) => {
  try {
    const empleado = await Empleado.findByPk(req.params.id, {
      include: [{ model: Archivo, as: 'archivos' }]
    });

    if (!empleado) return res.status(404).json({ error: 'Empleado no encontrado' });

    res.json(empleado); // devuelve todos los datos y los archivos
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al obtener empleado', detalles: error.message });
  }
};

// --- Generar PDF con tabla ---
exports.generarPDF = async (req, res) => {
  try {
    const empleados = await Empleado.findAll({
      include: [{ model: Archivo, as: 'archivos' }]
    });

    const doc = new PDFDocument({ margin: 30, size: 'A4', layout: 'landscape' });

    res.setHeader('Content-Disposition', 'attachment; filename=empleados.pdf');
    res.setHeader('Content-Type', 'application/pdf');

    doc.pipe(res);

    doc.fontSize(18).text('Reporte de Empleados', { align: 'center' });
    doc.moveDown();

    // Encabezado de tabla
    const tableTop = 80;
    const itemHeight = 20;
    let y = tableTop;

    const headers = [
      'ID', 'Nombre', 'Apellido Paterno', 'Apellido Materno', 'Puesto', 'Departamento',
      'IMSS', 'CURP', 'RFC', 'Fecha Nacimiento', 'Fecha Ingreso', 'Teléfono', 'Estatus'
    ];

    const columnWidths = [30, 80, 80, 80, 60, 60, 60, 80, 60, 80, 80, 70, 50];

    // Dibujar encabezados
    let x = doc.page.margins.left;
    headers.forEach((header, i) => {
      doc.font('Helvetica-Bold').fontSize(10).text(header, x, y, { width: columnWidths[i], align: 'left' });
      x += columnWidths[i];
    });

    y += itemHeight;

    // Dibujar filas
    empleados.forEach(emp => {
      x = doc.page.margins.left;
      const row = [
        emp.id,
        emp.nombre,
        emp.apellido_paterno || '',
        emp.apellido_materno || '',
        emp.puesto || '',
        emp.departamento || '',
        emp.imss || '',
        emp.curp || '',
        emp.rfc || '',
        emp.fecha_nacimiento,
        emp.fecha_ingreso,
        emp.telefono || '',
        emp.estatus || ''
      ];

      row.forEach((text, i) => {
        doc.font('Helvetica').fontSize(10).text(text, x, y, { width: columnWidths[i], align: 'left' });
        x += columnWidths[i];
      });

      y += itemHeight;

      // Saltar a nueva página si se sale del margen inferior
      if (y + itemHeight > doc.page.height - doc.page.margins.bottom) {
        doc.addPage({ layout: 'landscape' });
        y = tableTop;
      }
    });

    doc.end();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al generar PDF', detalles: error.message });
  }
};

// --- Generar reporte Excel ---
exports.generarExcel = async (req, res) => {
  try {
    const empleados = await Empleado.findAll({
      include: [{ model: Archivo, as: 'archivos' }]
    });

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Empleados');

    // Encabezados
    sheet.columns = [
      { header: 'ID', key: 'id', width: 5 },
      { header: 'Nombre', key: 'nombre', width: 20 },
      { header: 'Apellido Paterno', key: 'apellido_paterno', width: 15 },
      { header: 'Apellido Materno', key: 'apellido_materno', width: 15 },
      { header: 'Puesto', key: 'puesto', width: 15 },
      { header: 'Departamento', key: 'departamento', width: 15 },
      { header: 'IMSS', key: 'imss', width: 15 },
      { header: 'CURP', key: 'curp', width: 20 },
      { header: 'RFC', key: 'rfc', width: 15 },
      { header: 'Fecha Nacimiento', key: 'fecha_nacimiento', width: 15 },
      { header: 'Fecha Ingreso', key: 'fecha_ingreso', width: 15 },
      { header: 'Teléfono', key: 'telefono', width: 15 },
      { header: 'Estatus', key: 'estatus', width: 10 },
      { header: 'Foto', key: 'foto', width: 15 },
      { header: 'Archivos', key: 'archivos', width: 30 }
    ];

    // Filas
    empleados.forEach((emp, index) => {
      const row = sheet.addRow({
        id: emp.id,
        nombre: emp.nombre,
        apellido_paterno: emp.apellido_paterno,
        apellido_materno: emp.apellido_materno,
        puesto: emp.puesto,
        departamento: emp.departamento,
        imss: emp.imss,
        curp: emp.curp,
        rfc: emp.rfc,
        fecha_nacimiento: emp.fecha_nacimiento,
        fecha_ingreso: emp.fecha_ingreso,
        telefono: emp.telefono,
        estatus: emp.estatus,
        archivos: emp.archivos.map(a => a.nombre_archivo).join(', ')
      });

      // Agregar foto si existe
      if (emp.foto) {
        const fotoPath = path.join(__dirname, '..', emp.foto); // ruta local
        if (fs.existsSync(fotoPath)) {
          const imageId = workbook.addImage({
            filename: fotoPath,
            extension: path.extname(fotoPath).substring(1), // jpg, png
          });

          sheet.addImage(imageId, {
            tl: { col: 13, row: index + 1 }, // columna 14 (Foto)
            ext: { width: 50, height: 50 }
          });

          // Ajustar altura de fila para que quepa la imagen
          sheet.getRow(index + 2).height = 40;
        }
      }
    });

    res.setHeader(
      'Content-Disposition',
      'attachment; filename="empleados.xlsx"'
    );
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al generar Excel', detalles: error.message });
  }
};