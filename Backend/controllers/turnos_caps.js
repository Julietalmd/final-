const { connection } = require('../config/dataBase');

// 🩺 Obtener todos los turnos
const obtenerTurnos = (req, res) => {
  const sql = `
    SELECT 
      t.id_turno, 
      t.dia, 
      t.hora, 
      t.estado, 
      t.observaciones, 
      t.creado_en,
      u.nombre AS nombre_usuario, 
      u.apellido AS apellido_usuario,
      m.nombre AS nombre_medico, 
      m.apellido AS apellido_medico,
      e.nombre AS especialidad
    FROM turnos_caps t
    LEFT JOIN usuarios u ON t.id_usuario = u.id_usuario
    LEFT JOIN medicos m ON t.id_medico = m.id_medico
    LEFT JOIN especialidades e ON m.id_especialidad = e.id_especialidad
    ORDER BY t.dia, t.hora
  `;

  connection.query(sql, (error, results) => {
    if (error) return res.status(500).json({ error: 'Error al obtener los turnos' });
    res.json(results);
  });
};

// 🗓️ Obtener turnos por médico y fecha
const obtenerTurnosPorMedico = (req, res) => {
  const { id_medico, fecha } = req.params;
  const sql = `
    SELECT id_turno, dia, hora, estado
    FROM turnos_caps
    WHERE id_medico = ? AND dia = ?
  `;
  connection.query(sql, [id_medico, fecha], (error, results) => {
    if (error) return res.status(500).json({ error: 'Error al obtener los turnos del médico' });
    res.json(results);
  });
};

// ➕ Crear turno (reserva)
const crearTurno = (req, res) => {
  const { id_usuario, id_familiar, id_medico, dia, hora, observaciones } = req.body;

  if (!id_usuario || !id_medico || !dia || !hora) {
    return res.status(400).json({ error: 'Faltan datos obligatorios' });
  }

  const sql = `
    INSERT INTO turnos_caps (id_usuario, id_familiar, id_medico, dia, hora, observaciones, estado, creado_en)
    VALUES (?, ?, ?, ?, ?, ?, 'pendiente', NOW())
  `;

  connection.query(sql, [id_usuario, id_familiar || null, id_medico, dia, hora, observaciones || null], (error, result) => {
    if (error) return res.status(500).json({ error: 'Error al registrar el turno' });
    res.json({ message: 'Turno creado exitosamente', id_turno: result.insertId });
  });
};

// ✏️ Actualizar turno (confirmar / cancelar)
const actualizarTurno = (req, res) => {
  const { id } = req.params;
  const { estado, observaciones } = req.body;

  const sql = `UPDATE turnos_caps SET estado = ?, observaciones = ? WHERE id_turno = ?`;
  connection.query(sql, [estado, observaciones, id], (error) => {
    if (error) return res.status(500).json({ error: 'Error al actualizar el turno' });
    res.json({ message: 'Turno actualizado correctamente' });
  });
};

// ❌ Eliminar turno
const eliminarTurno = (req, res) => {
  const { id } = req.params;
  connection.query('DELETE FROM turnos_caps WHERE id_turno = ?', [id], (error) => {
    if (error) return res.status(500).json({ error: 'Error al eliminar el turno' });
    res.json({ message: 'Turno eliminado correctamente' });
  });
};

module.exports = {
  obtenerTurnos,
  obtenerTurnosPorMedico,
  crearTurno,
  actualizarTurno,
  eliminarTurno,
};
