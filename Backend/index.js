const express = require('express');
const cors = require('cors');
const { connection } = require('./config/dataBase');

// Routers
const usuariosRouter = require('./Router/usuarios');
const familiaresRouter = require('./Router/familiares');
const vinculosRouter = require('./Router/vinculos_familiares'); // si tenés este router
const turnosRouter = require('./Router/turnos_caps');



const app = express();
const PORT = 8000;

// Middlewares
app.use(cors());
app.use(express.json());

// Hacemos que la conexión esté disponible en req
app.use((req, res, next) => {
  req.db = connection;
  next();
});

// Rutas
app.use('/api/usuarios', usuariosRouter);
app.use('/api/familiares', familiaresRouter);
app.use('/api/vinculos_familiares', vinculosRouter); // si usás vínculos
app.use('/api/turnos', turnosRouter);

// Ruta de prueba
app.get('/', (req, res) => {
  res.send('API funcionando correctamente');
});

// Manejo de errores 404
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});
