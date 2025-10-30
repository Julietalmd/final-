// controllers/familiares.js
const { connection } = require('../config/dataBase');

const mostrarFamiliares = (req, res) => {
  connection.query('SELECT * FROM familiares', (error, results) => {
    if (error) return res.status(500).json({ error: 'Error al obtener familiares' });
    res.json(results);
  });
};

const crearFamiliar = (req, res) => {
  const { nombre, apellido, fecha_nacimiento, dni } = req.body;
  if (!nombre || !apellido || !dni || !fecha_nacimiento)
    return res.status(400).json({ error: 'Campos obligatorios incompletos' });

  connection.query(
    'INSERT INTO familiares (nombre, apellido, fecha_nacimiento, dni) VALUES (?, ?, ?, ?)',
    [nombre, apellido, fecha_nacimiento, dni],
    (error, results) => {
      if (error) {
        console.error('Error insert familiar:', error);
        return res.status(500).json({ error: 'Error al crear familiar' });
      }
      res.json({ message: 'Familiar creado', id_familiar: results.insertId });
    }
  );
};

// Devuelve id_familiar por DNI
const verificarDniFamiliar = (req, res) => {
  const { dni } = req.query;
  if (!dni) return res.status(400).json({ error: 'Falta parámetro dni' });

  connection.query(
    'SELECT id_familiar FROM familiares WHERE dni = ?',
    [dni],
    (error, results) => {
      if (error) {
        console.error('Error verificarDniFamiliar:', error);
        return res.status(500).json({ error: 'Error al verificar DNI' });
      }
      if (results.length > 0) res.json({ existe: true, id_familiar: results[0].id_familiar });
      else res.json({ existe: false });
    }
  );
};

// Devuelve posibles fechas (1 real + 2 falsas)
const verificarDniYGenerarFechas = (req, res) => {
  const { dni } = req.query;
  if (!dni) return res.status(400).json({ fechas: [], nombre: '', apellido: '' });

  connection.query(
    'SELECT nombre, apellido, fecha_nacimiento FROM familiares WHERE dni = ? LIMIT 1',
    [dni],
    (error, results) => {
      if (error) {
        console.error('Error verificarDniYGenerarFechas:', error);
        return res.status(500).json({ error: 'Error al buscar fechas' });
      }
      if (results.length === 0) return res.json({ fechas: [], nombre: '', apellido: '' });

      const fechaReal = results[0].fecha_nacimiento;
      const nombre = results[0].nombre;
      const apellido = results[0].apellido;

      const fechaFicticia1 = new Date(new Date(fechaReal).getTime() + 1000 * 60 * 60 * 24 * 365)
        .toISOString().split('T')[0];
      const fechaFicticia2 = new Date(new Date(fechaReal).getTime() - 1000 * 60 * 60 * 24 * 365)
        .toISOString().split('T')[0];

      res.json({ fechas: [fechaReal, fechaFicticia1, fechaFicticia2], nombre, apellido });
    }
  );
};

// Verificar DNI + Fecha (acepta fecha o fecha_nacimiento)
const verificarDniYFecha = (req, res) => {
  const dni = req.query.dni;
  const fecha = req.query.fecha || req.query.fecha_nacimiento;

  if (!dni || !fecha) {
    return res.status(400).json({ error: 'Faltan parámetros dni o fecha' });
  }

  connection.query(
    'SELECT * FROM familiares WHERE dni = ? AND DATE(fecha_nacimiento) = ? LIMIT 1',
    [dni, fecha],
    (error, results) => {
      if (error) {
        console.error('Error verificarDniYFecha:', error);
        return res.status(500).json({ error: 'Error al verificar datos' });
      }
      if (results.length === 0)
        return res.status(400).json({ error: 'Datos incorrectos: combinación DNI/fecha no válida' });

      const familiar = results[0];
      res.json({
        id_familiar: familiar.id_familiar,
        nombre: familiar.nombre,
        apellido: familiar.apellido,
        fecha_nacimiento: familiar.fecha_nacimiento,
        dni: familiar.dni
      });
    }
  );
};
const obtenerFamiliaresPorUsuario = (req, res) => {
  const { id_usuario } = req.params;

  const sql = `
    SELECT f.id_familiar, f.nombre, f.apellido, f.dni, f.fecha_nacimiento, v.tipo_relacion
    FROM vinculos_familiares v
    INNER JOIN familiares f ON v.id_familiar = f.id_familiar
    WHERE v.id_usuario = ?
  `;

  connection.query(sql, [id_usuario], (error, results) => {
    if (error) return res.status(500).json({ error: "Error al obtener familiares" });
    res.json(results);
  });
};

module.exports = {
  mostrarFamiliares,
  crearFamiliar,
  verificarDniFamiliar,
  verificarDniYGenerarFechas,
  verificarDniYFecha,
  obtenerFamiliaresPorUsuario
};
