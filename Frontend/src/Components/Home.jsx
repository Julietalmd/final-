import axios from "axios";
import { useEffect, useState } from "react";
import { ENDPOINTS, URL_USUARIOS } from "../endpoints/endpoints";
import { Table, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom"; // 👈 Importamos el hook

const Home = () => {
  const [datos, setDatos] = useState([]);
  const navigate = useNavigate(); // 👈 Inicializamos el hook

  const getUsuarios = async () => {
    try {
      const response = await axios.get(ENDPOINTS + URL_USUARIOS);
      if (response.status === 200) {
        setDatos(response.data);
        console.log("Usuarios obtenidos:", response.data);
      }
    } catch (error) {
      console.error("Error al obtener los usuarios:", error);
    }
  };

  useEffect(() => {
    getUsuarios();
  }, []);

  const formatearFecha = (fecha) => {
    if (!fecha) return "";
    const f = new Date(fecha);
    const dia = String(f.getDate()).padStart(2, "0");
    const mes = String(f.getMonth() + 1).padStart(2, "0");
    const anio = f.getFullYear();
    return `${dia}/${mes}/${anio}`;
  };

  // 👇 Función para ir a la página de turnos
  const irATurnos = () => {
    navigate("/turcaps");
  };

  return (
    <div
      className="home-container"
      style={{
        padding: "30px",
        minHeight: "100vh",
        backgroundColor: "#f6fff6",
      }}
    >
      <h1 style={{ textAlign: "center", marginBottom: "30px", color: "#333" }}>
        Listado de Usuarios
      </h1>

      <Table striped bordered hover responsive>
        <thead style={{ backgroundColor: "#28a745", color: "#fff" }}>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Apellido</th>
            <th>Fecha de nacimiento</th>
            <th>DNI</th>
            <th>Domicilio</th>
            <th>Contraseña</th>
            <th>Teléfono</th>
            <th>Email</th>
          </tr>
        </thead>
        <tbody>
          {datos.length > 0 ? (
            datos.map((usuario) => (
              <tr key={usuario.id_usuario}>
                <td>{usuario.id_usuario}</td>
                <td>{usuario.nombre}</td>
                <td>{usuario.apellido}</td>
                <td>{formatearFecha(usuario.fecha_nacimiento)}</td>
                <td>{usuario.dni}</td>
                <td>{usuario.domicilio}</td>
                <td>{usuario.contrasena}</td>
                <td>{usuario.telefono}</td>
                <td>{usuario.email}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="9" style={{ textAlign: "center", color: "#555" }}>
                Cargando usuarios...
              </td>
            </tr>
          )}
        </tbody>
      </Table>

      {/* 👇 Botón para ir a Turnos */}
      <div style={{ textAlign: "center", marginTop: "30px" }}>
        <Button
          variant="success"
          size="lg"
          onClick={irATurnos}
          style={{
            backgroundColor: "#28a745",
            border: "none",
            padding: "12px 40px",
            borderRadius: "10px",
            fontWeight: "bold",
            fontSize: "18px",
            boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)",
            transition: "all 0.2s ease",
          }}
          onMouseOver={(e) =>
            (e.target.style.backgroundColor = "#218838")
          }
          onMouseOut={(e) => (e.target.style.backgroundColor = "#28a745")}
        >
          Ir a Turnos Médicos 🩺
        </Button>
      </div>
    </div>
  );
};

export default Home;

