// controllers/usuarios.js
const { connection } = require('../config/dataBase');

// === MOSTRAR TODOS LOS USUARIOS ===
const mostrarUsuarios = (req, res) => {
  connection.query('SELECT * FROM usuarios', (error, results) => {
    if (error) return res.status(500).json({ error: 'Error al obtener usuarios' });
    res.json(results);
  });
};

// === MOSTRAR USUARIO POR ID ===
const mostrarUsuario = (req, res) => {
  const { id } = req.params;
  connection.query('SELECT * FROM usuarios WHERE id_usuario = ?', [id], (error, results) => {
    if (error) return res.status(500).json({ error: 'Error al obtener usuario' });
    if (results.length === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json(results[0]);
  });
};

// === REGISTRAR USUARIO ===
const registrarUsuario = (req, res) => {
  const { nombre, apellido, fecha_nacimiento, dni, domicilio, telefono, email, contrasena, tiene_hijos, hijos } = req.body;

  if (!nombre || !apellido || !fecha_nacimiento || !dni || !email || !contrasena) {
    return res.status(400).json({ error: 'Campos obligatorios incompletos' });
  }

  connection.query(
    'INSERT INTO usuarios (nombre, apellido, fecha_nacimiento, dni, domicilio, telefono, email, contrasena, tiene_hijos, estado, rol, fecha_registro) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, "pendiente", "usuario", NOW())',
    [nombre, apellido, fecha_nacimiento, dni, domicilio, telefono, email, contrasena, tiene_hijos ? 1 : 0],
    (insertErr, insertResults) => {
      if (insertErr) return res.status(500).json({ error: 'Error al registrar usuario' });

      const usuarioId = insertResults.insertId;

      if (!tiene_hijos || !Array.isArray(hijos) || hijos.length === 0) {
        return res.json({ message: 'Usuario registrado', id: usuarioId });
      }

      const procesarHijo = (idx) => {
        if (idx >= hijos.length) {
          return res.json({ message: 'Usuario y familiares registrados', id: usuarioId });
        }
        const hijo = hijos[idx];

        const crearVinculo = (id_familiar) => {
          connection.query(
            'SELECT * FROM vinculos_familiares WHERE id_usuario = ? AND id_familiar = ?',
            [usuarioId, id_familiar],
            (checkErr, checkRes) => {
              if (checkErr) return res.status(500).json({ error: 'Error verificando vínculo' });
              if (checkRes.length > 0) return procesarHijo(idx + 1);
              connection.query(
                'INSERT INTO vinculos_familiares (id_usuario, id_familiar, tipo_relacion) VALUES (?, ?, ?)',
                [usuarioId, id_familiar, hijo.tipoRelacion || 'padre'],
                (vinErr) => {
                  if (vinErr) return res.status(500).json({ error: 'Error creando vínculo' });
                  return procesarHijo(idx + 1);
                }
              );
            }
          );
        };

        if (hijo.id_familiar) {
          return crearVinculo(hijo.id_familiar);
        }

        if (hijo.existe) {
          if (!hijo.dni || !hijo.fecha_nacimiento) {
            return res.status(400).json({ error: 'Faltan dni o fecha para verificar hijo existente' });
          }
          connection.query(
            'SELECT id_familiar FROM familiares WHERE dni = ? AND DATE(fecha_nacimiento) = ? LIMIT 1',
            [hijo.dni, hijo.fecha_nacimiento],
            (selErr, selRes) => {
              if (selErr) return res.status(500).json({ error: 'Error buscando familiar existente' });
              if (selRes.length > 0) return crearVinculo(selRes[0].id_familiar);
              return res.status(400).json({ error: `No se encontró familiar existente con DNI ${hijo.dni} y fecha ${hijo.fecha_nacimiento}` });
            }
          );
          return;
        }

        if (!hijo.nombre || !hijo.apellido || !hijo.fecha_nacimiento || !hijo.dni) {
          return res.status(400).json({ error: 'Faltan datos para crear familiar' });
        }

        connection.query(
          'INSERT INTO familiares (nombre, apellido, fecha_nacimiento, dni) VALUES (?, ?, ?, ?)',
          [hijo.nombre, hijo.apellido, hijo.fecha_nacimiento, hijo.dni],
          (insFamErr, insFamRes) => {
            if (insFamErr) return res.status(500).json({ error: 'Error creando familiar' });
            const newIdFamiliar = insFamRes.insertId;
            crearVinculo(newIdFamiliar);
          }
        );
      };

      procesarHijo(0);
    }
  );
};

// === LOGIN ===
const loginUsuario = (req, res) => {
  const { email, contrasena } = req.body;
  if (!email || !contrasena) return res.status(400).json({ error: 'Email y contraseña requeridos' });

  connection.query('SELECT * FROM usuarios WHERE email = ?', [email], (error, results) => {
    if (error) return res.status(500).json({ error: 'Error al buscar usuario' });
    if (results.length === 0) return res.status(404).json({ error: 'Usuario no encontrado' });

    const usuario = results[0];
    if (usuario.contrasena !== contrasena) return res.status(401).json({ error: 'Contraseña incorrecta' });

    res.json({ message: 'Login exitoso', usuario });
  });
};

// === APROBAR USUARIO ===
const aprobarUsuario = (req, res) => {
  const { id } = req.params;
  connection.query("UPDATE usuarios SET estado = 'aprobado' WHERE id_usuario = ?", [id], (error) => {
    if (error) return res.status(500).json({ error: 'Error al aprobar usuario' });
    res.json({ message: 'Usuario aprobado correctamente' });
  });
};

// === CAMBIAR ESTADO (activar/suspender) ===
const cambiarEstadoUsuario = (req, res) => {
  const { id } = req.params;
  const { estado } = req.body;
  connection.query('UPDATE usuarios SET estado = ? WHERE id_usuario = ?', [estado, id], (error) => {
    if (error) return res.status(500).json({ error: 'Error al cambiar estado' });
    res.json({ message: 'Estado actualizado correctamente' });
  });
};

// === EDITAR USUARIO ===
const editarUsuario = (req, res) => {
  const { id } = req.params;
  const { nombre, apellido, dni, domicilio, email, telefono, contrasena } = req.body;

  const params = [nombre, apellido, dni, domicilio, email, telefono, id];
  let sql = 'UPDATE usuarios SET nombre = ?, apellido = ?, dni = ?, domicilio = ?, email = ?, telefono = ? WHERE id_usuario = ?';

  connection.query(sql, params, (error) => {
    if (error) return res.status(500).json({ error: 'Error al actualizar usuario' });

    if (typeof contrasena !== 'undefined') {
      connection.query('UPDATE usuarios SET contrasena = ? WHERE id_usuario = ?', [contrasena, id], (err2) => {
        if (err2) return res.status(500).json({ error: 'Error al actualizar contraseña' });
        return res.json({ message: 'Usuario (y contraseña) actualizado correctamente' });
      });
    } else {
      return res.json({ message: 'Usuario actualizado correctamente' });
    }
  });
};

// === ELIMINAR USUARIO ===
// === ELIMINAR USUARIO (versión robusta) ===
const eliminarUsuario = (req, res) => {
  const { id } = req.params;
  console.log("Intentando eliminar usuario ID:", id);

  // Borrar vínculos familiares primero
  connection.query('DELETE FROM vinculos_familiares WHERE id_usuario = ?', [id], (err1) => {
    if (err1) {
      console.error("Error al borrar vínculos familiares:", err1);
      return res.status(500).json({ error: 'Error al borrar vínculos familiares' });
    }

    // Luego borrar usuario
    connection.query('DELETE FROM usuarios WHERE id_usuario = ? OR id = ?', [id, id], (err2, result) => {
      if (err2) {
        console.error("Error al eliminar usuario:", err2);
        return res.status(500).json({ error: 'Error al eliminar usuario' });
      }

      if (result.affectedRows === 0) {
        console.warn("No se encontró usuario con ID:", id);
        return res.status(404).json({ error: 'Usuario no encontrado' });
      }

      console.log("Usuario eliminado correctamente:", id);
      res.json({ message: 'Usuario eliminado correctamente' });
    });
  });
};

module.exports = {
  mostrarUsuarios,
  mostrarUsuario,
  registrarUsuario,
  loginUsuario,
  aprobarUsuario,
  cambiarEstadoUsuario,
  editarUsuario,
  eliminarUsuario,
};
