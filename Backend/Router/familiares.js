const express = require('express');
const router = express.Router();
const {
  mostrarFamiliares,
  crearFamiliar,
  verificarDniFamiliar,
  verificarDniYGenerarFechas,
  verificarDniYFecha, 
  obtenerFamiliaresPorUsuario
} = require('../controllers/familiares');

router.get('/', mostrarFamiliares);
router.post('/', crearFamiliar);
router.get('/verificar-dni', verificarDniFamiliar);
router.get('/fechas-posibles', verificarDniYGenerarFechas);
router.get('/por-fecha', verificarDniYFecha);
router.get("/:id_usuario", obtenerFamiliaresPorUsuario);
module.exports = router;
