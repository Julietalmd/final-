const express = require('express');
const router = express.Router();
const {
  obtenerTurnos,
  obtenerTurnosPorMedico,
  crearTurno,
  actualizarTurno,
  eliminarTurno
} = require('../controllers/turnos_caps');

router.get('/', obtenerTurnos);
router.get('/:id_medico/:fecha', obtenerTurnosPorMedico);
router.post('/', crearTurno);
router.put('/:id', actualizarTurno);
router.delete('/:id', eliminarTurno);

module.exports = router;
