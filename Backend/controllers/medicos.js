const { connection } = require('../config/dataBase');

// Obtener todos los médicos con especialidad
const obtenerMedicos = (req, res) => {
  const sql = `
    SELECT 
      m.id_medico, 
      m.nombre, 
      m.apellido, 
      e.nombre AS especialidad,
      m.email,
      s.nombre AS sector
    FROM medicos m
    LEFT JOIN especialidades e ON m.id_especialidad = e.id_especialidad
    LEFT JOIN sectores s ON m.id_sector = s.id_sector
  `;
  connection.query(sql, (error, results) => {
    if (error) return res.status(500).json({ error: 'Error al obtener médicos' });
    res.json(results);
  });
};

module.exports = { obtenerMedicos };
