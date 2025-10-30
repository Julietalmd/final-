// controllers/vinculos_familiares.js
const { connection } = require('../config/dataBase');

// Crear vínculo evitando duplicados y validando familiar existente
const crearVinculo = (req, res) => {
  const { id_usuario, id_familiar, dni_hijo, fecha_nacimiento, tipo_relacion } = req.body;

  if (!id_usuario || (!id_familiar && (!dni_hijo || !fecha_nacimiento)) || !tipo_relacion) {
    return res.status(400).json({ error: 'Campos obligatorios incompletos' });
  }

  const idUsuarioNum = Number(id_usuario);
  if (isNaN(idUsuarioNum)) {
    return res.status(400).json({ error: 'ID de usuario inválido' });
  }

  const continuarConVinculo = (idFamiliar) => {
    connection.query(
      'SELECT * FROM vinculos_familiares WHERE id_usuario = ? AND id_familiar = ?',
      [idUsuarioNum, idFamiliar],
      (err2, resultsVinculo) => {
        if (err2) {
          console.error('Error verificar vínculo:', err2);
          return res.status(500).json({ error: 'Error al verificar vínculo' });
        }
        if (resultsVinculo.length > 0) {
          return res.status(400).json({ error: 'Este hijo ya está vinculado a este usuario' });
        }

        connection.query(
          'INSERT INTO vinculos_familiares (id_usuario, id_familiar, tipo_relacion) VALUES (?, ?, ?)',
          [idUsuarioNum, idFamiliar, tipo_relacion],
          (err3, resultsInsert) => {
            if (err3) {
              console.error('Error crear vínculo:', err3);
              return res.status(500).json({ error: 'Error al crear vínculo' });
            }
            res.json({ message: 'Vínculo creado correctamente', id_vinculo: resultsInsert.insertId });
          }
        );
      }
    );
  };

  if (!id_familiar) {
    connection.query(
      'SELECT id_familiar FROM familiares WHERE dni = ? AND DATE(fecha_nacimiento) = ? LIMIT 1',
      [dni_hijo, fecha_nacimiento],
      (err, resultsFamiliar) => {
        if (err) {
          console.error('Error buscar familiar:', err);
          return res.status(500).json({ error: 'Error al buscar familiar' });
        }
        if (resultsFamiliar.length === 0) {
          return res.status(400).json({ error: 'Datos incorrectos: no se encontró familiar con ese DNI y fecha' });
        }
        continuarConVinculo(resultsFamiliar[0].id_familiar);
      }
    );
  } else {
    continuarConVinculo(id_familiar);
  }
};

// Listar vínculos de un usuario
const mostrarVinculos = (req, res) => {
  const { id_usuario } = req.params;
  if (!id_usuario) return res.status(400).json({ error: 'Falta el id del usuario' });

  connection.query(
    `SELECT vf.id_vinculo, f.nombre, f.apellido, f.fecha_nacimiento, f.dni, vf.tipo_relacion
     FROM vinculos_familiares vf
     JOIN familiares f ON vf.id_familiar = f.id_familiar
     WHERE vf.id_usuario = ?`,
    [id_usuario],
    (error, results) => {
      if (error) {
        console.error('Error obtener vínculos:', error);
        return res.status(500).json({ error: 'Error al obtener vínculos' });
      }
      res.json(results);
    }
  );
};

module.exports = { crearVinculo, mostrarVinculos };
