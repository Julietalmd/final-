const express = require('express');
const router = express.Router();
const { obtenerMedicos } = require('../controllers/medicos');

router.get('/', obtenerMedicos);

module.exports = router;
