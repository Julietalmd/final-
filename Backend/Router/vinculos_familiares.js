const express = require('express');
const router = express.Router();
const { crearVinculo, mostrarVinculos } = require('../controllers/vinculos_familiares');

router.post('/', crearVinculo);
router.get('/:id_usuario', mostrarVinculos);

module.exports = router;
