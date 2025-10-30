const express = require("express");
const router = express.Router();
const {
  mostrarUsuarios,
  mostrarUsuario,
  registrarUsuario,
  loginUsuario,
  aprobarUsuario,
  cambiarEstadoUsuario,
  editarUsuario,
  eliminarUsuario,
} = require("../controllers/usuarios");

router.get("/", mostrarUsuarios);
router.get("/:id", mostrarUsuario);
router.post("/register", registrarUsuario);
router.post("/login", loginUsuario);
router.put("/:id/aprobar", aprobarUsuario);
router.put("/:id/estado", cambiarEstadoUsuario);
router.put("/:id", editarUsuario);
router.delete("/:id", eliminarUsuario);

module.exports = router;
