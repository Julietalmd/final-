import React, { useState, useEffect } from "react";
// Volvemos a importar Modal
import { Table, Button, Modal, Spinner, Form } from "react-bootstrap";
import "./UsuariosPage.css";

const UsuariosPage = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [filtro, setFiltro] = useState("");
  const [loading, setLoading] = useState(true);
  
  // Este state vuelve a controlar el modal principal
  const [showDetalles, setShowDetalles] = useState(false);
  
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState(null);
  
  // Este state controla el "interior" del modal
  const [showAgregarFamiliar, setShowAgregarFamiliar] = useState(false);
  
  const [familiares, setFamiliares] = useState([]);
  const [familiarSeleccionado, setFamiliarSeleccionado] = useState("");
  const [tipoRelacion, setTipoRelacion] = useState("");
  const [agregarNuevo, setAgregarNuevo] = useState(false);
  const [nuevoFamiliar, setNuevoFamiliar] = useState({
    nombre: "",
    apellido: "",
    dni: "",
  });

  const API_BASE_URL = "http://localhost:8000/api";

  useEffect(() => {
    obtenerUsuarios();
    obtenerFamiliares();
  }, []);

  const obtenerUsuarios = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/usuarios`);
      const data = await response.json();
      setUsuarios(data);
    } catch (error) {
      console.error("Error al obtener usuarios:", error);
    } finally {
      setLoading(false);
    }
  };

  const obtenerFamiliares = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/familiares`);
      const data = await res.json();
      setFamiliares(data);
    } catch (error) {
      console.error("Error al cargar familiares:", error);
    }
  };

  const aprobarUsuario = async (id) => {
    if (!window.confirm("¿Aprobar este usuario?")) return;
    try {
      await fetch(`${API_BASE_URL}/usuarios/aprobar/${id}`, {
        method: "PUT",
      });
      obtenerUsuarios();
    } catch (error) {
      console.error("Error al aprobar usuario:", error);
    }
  };

  // Nueva función para cerrar y resetear el modal
  const cerrarModalDetalles = () => {
    setShowDetalles(false);
    setUsuarioSeleccionado(null);
    setShowAgregarFamiliar(false); // Resetea la vista interna
  };

  const suspenderUsuario = async (id, estadoActual) => {
    const nuevoEstado = estadoActual === "activo" ? "suspendido" : "activo";
    if (!window.confirm(`¿Cambiar el estado del usuario a ${nuevoEstado}?`))
      return;
    try {
      await fetch(`${API_BASE_URL}/usuarios/estado/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado: nuevoEstado }),
      });
      cerrarModalDetalles(); // Cierra el modal
      obtenerUsuarios();
    } catch (error) {
      console.error("Error al cambiar estado:", error);
    }
  };

  const editarUsuario = async (usuario) => {
    const nombre = prompt("Nuevo nombre:", usuario.nombre);
    const apellido = prompt("Nuevo apellido:", usuario.apellido);
    const email = prompt("Nuevo email:", usuario.email);

    if (!nombre || !apellido || !email) return alert("Datos incompletos");

    try {
      await fetch(`${API_BASE_URL}/usuarios/editar/${usuario.id_usuario}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, apellido, email }),
      });
      obtenerUsuarios();
      cerrarModalDetalles(); // Cierra el modal
    } catch (error) {
      console.error("Error al editar usuario:", error);
    }
  };

  const eliminarUsuario = async (id) => {
    if (
      !window.confirm("🔴 ADVERTENCIA: ¿Eliminar este usuario de forma permanente?")
    )
      return;
    try {
      await fetch(`${API_BASE_URL}/usuarios/${id}`, {
        method: "DELETE",
      });
      cerrarModalDetalles(); // Cierra el modal
      obtenerUsuarios();
    } catch (error) {
      console.error("Error al eliminar usuario:", error);
    }
  };

  const verDetalles = async (usuario) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/usuarios/${usuario.id_usuario}/familiares`
      );
      const detallesCompletos = await response.json();

      const familiaresData = Array.isArray(detallesCompletos)
        ? detallesCompletos
        : detallesCompletos.familiares || [];

      setUsuarioSeleccionado({ ...usuario, familiares: familiaresData });
      setShowAgregarFamiliar(false); // Asegura que se muestren los detalles primero
      setShowDetalles(true); // Abre el modal
    } catch (error) {
      console.error("Error al cargar detalles del usuario:", error);
      setUsuarioSeleccionado(usuario);
      setShowAgregarFamiliar(false);
      setShowDetalles(true);
    }
  };

  const vincularFamiliar = async () => {
    if (!tipoRelacion) return alert("Debes especificar el tipo de relación");

    try {
      let id_familiar = familiarSeleccionado;

      if (agregarNuevo) {
        if (!nuevoFamiliar.nombre || !nuevoFamiliar.apellido || !nuevoFamiliar.dni)
          return alert("Completa los datos del nuevo familiar");

        const res = await fetch(`${API_BASE_URL}/familiares`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(nuevoFamiliar),
        });

        const nuevo = await res.json();
        id_familiar = nuevo.id_familiar;
      } else if (!familiarSeleccionado) {
        return alert("Selecciona un familiar existente");
      }

      await fetch(`${API_BASE_URL}/vinculos_familiares`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_usuario: usuarioSeleccionado.id_usuario,
          id_familiar,
          tipo_relacion: tipoRelacion,
        }),
      });

      alert("Familiar vinculado correctamente ✅");
      setShowAgregarFamiliar(false); // Vuelve a la vista de detalles
      verDetalles(usuarioSeleccionado); // Recarga los familiares en el modal
    } catch (error) {
      console.error("Error al vincular familiar:", error);
      alert("Hubo un error al vincular al familiar.");
    }
  };

  const desvincularFamiliar = async (id_vinculo) => {
    if (!window.confirm("¿Eliminar este vínculo?")) return;
    try {
      await fetch(`${API_BASE_URL}/vinculos/${id_vinculo}`, {
        method: "DELETE",
      });
      verDetalles(usuarioSeleccionado); // Recarga los familiares
    } catch (error) {
      console.error("Error al desvincular familiar:", error);
    }
  };

  const usuariosFiltrados = usuarios.filter((u) =>
    `${u.nombre} ${u.apellido} ${u.dni}`
      .toLowerCase()
      .includes(filtro.toLowerCase())
  );

  // === RENDERIZADO JSX ===
  
  return (
    <div className="usuarios-page">
      <h2 className="usuarios-title">Gestión de Usuarios</h2>

      <div className="usuarios-toolbar">
        <input
          type="text"
          className="usuarios-search"
          placeholder="Buscar usuario..."
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
        />
      </div>

      {/* Volvemos a tener solo la tabla en el layout principal */}
      <div className="usuarios-table-container">
        {loading ? (
          <div className="spinner-container">
            <Spinner animation="border" />
          </div>
        ) : (
          <div className="usuarios-table">
            <Table striped bordered hover responsive>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Apellido</th>
                  <th>DNI</th>
                  <th>Email</th>
                  <th>Estado</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {usuariosFiltrados.map((u) => (
                  <tr key={u.id_usuario}>
                    <td>{u.nombre}</td>
                    <td>{u.apellido}</td>
                    <td>{u.dni}</td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`estado ${u.estado?.toLowerCase()}`}>
                        {u.estado}
                      </span>
                    </td>
                    <td>
                      {u.estado === "pendiente" ? (
                        <Button
                          variant="success"
                          size="sm"
                          onClick={() => aprobarUsuario(u.id_usuario)}
                        >
                          Habilitar
                        </Button>
                      ) : (
                        <Button
                          variant="info"
                          size="sm"
                          onClick={() => verDetalles(u)}
                        >
                          Ver más
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        )}
      </div>

      {/* === MODAL ÚNICO Y CENTRADO === */}
      <Modal
        show={showDetalles}
        onHide={cerrarModalDetalles}
        centered // ¡Esta es la prop clave que querías!
        size="lg"
        dialogClassName="usuario-detalle-modal" // Para el max-width
      >
        <Modal.Header closeButton>
          <Modal.Title>
            {/* El título cambia según la vista */}
            {showAgregarFamiliar ? "Vincular Familiar" : "Detalles del Usuario"}
          </Modal.Title>
        </Modal.Header>
        
        <Modal.Body>
          {/* Si no hay usuario, no muestra nada (esto no debería pasar) */}
          {!usuarioSeleccionado ? (
            <Spinner animation="border" />
          ) : (
            <>
              {/* VISTA 1: FORMULARIO AGREGAR FAMILIAR */}
              {showAgregarFamiliar ? (
                <Form>
                  <Button variant="outline-secondary" size="sm" onClick={() => setShowAgregarFamiliar(false)}>
                    ← Volver a Detalles
                  </Button>
                  
                  <Form.Check
                    type="switch"
                    id="agregarNuevoSwitch"
                    label="Agregar un nuevo familiar"
                    checked={agregarNuevo}
                    onChange={(e) => setAgregarNuevo(e.target.checked)}
                    className="mt-3"
                  />

                  {!agregarNuevo ? (
                    <Form.Group className="mt-3">
                      <Form.Label>Seleccioná un familiar</Form.Label>
                      <Form.Select
                        value={familiarSeleccionado}
                        onChange={(e) => setFamiliarSeleccionado(e.target.value)}
                      >
                        <option value="">-- Elegir --</option>
                        {familiares.map((f) => (
                          <option key={f.id_familiar} value={f.id_familiar}>
                            {f.nombre} {f.apellido} - {f.dni}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  ) : (
                    <>
                      <Form.Group className="mt-3">
                        <Form.Label>Nombre</Form.Label>
                        <Form.Control
                          type="text"
                          value={nuevoFamiliar.nombre}
                          onChange={(e) =>
                            setNuevoFamiliar({ ...nuevoFamiliar, nombre: e.target.value })
                          }
                        />
                      </Form.Group>
                      <Form.Group className="mt-3">
                        <Form.Label>Apellido</Form.Label>
                        <Form.Control
                          type="text"
                          value={nuevoFamiliar.apellido}
                          onChange={(e) =>
                            setNuevoFamiliar({ ...nuevoFamiliar, apellido: e.target.value })
                          }
                        />
                      </Form.Group>
                      <Form.Group className="mt-3">
                        <Form.Label>DNI</Form.Label>
                        <Form.Control
                          type="text"
                          value={nuevoFamiliar.dni}
                          onChange={(e) =>
                            setNuevoFamiliar({ ...nuevoFamiliar, dni: e.target.value })
                          }
                        />
                      </Form.Group>
                    </>
                  )}

                  <Form.Group className="mt-3">
                    <Form.Label>Tipo de relación</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="Ej: Madre, Hijo..."
                      value={tipoRelacion}
                      onChange={(e) => setTipoRelacion(e.target.value)}
                    />
                  </Form.Group>

                  <div className="text-center mt-4">
                    <Button variant="success" onClick={vincularFamiliar}>
                      Guardar vínculo
                    </Button>
                  </div>
                </Form>
              ) : (
                
                /* VISTA 2: DETALLES DEL USUARIO */
                <>
                  <h5 className="modal-user-name">
                    {usuarioSeleccionado.nombre} {usuarioSeleccionado.apellido}
                  </h5>
                  <p><strong>DNI:</strong> {usuarioSeleccionado.dni}</p>
                  <p><strong>Email:</strong> {usuarioSeleccionado.email}</p>
                  <p><strong>Teléfono:</strong> {usuarioSeleccionado.telefono || "N/A"}</p>
                  <p><strong>Domicilio:</strong> {usuarioSeleccionado.domicilio || "N/A"}</p>
                  <p>
                    <strong>Estado:</strong>{" "}
                    <span className={`estado ${usuarioSeleccionado.estado?.toLowerCase()}`}>
                      {usuarioSeleccionado.estado}
                    </span>
                  </p>

                  <hr />
                  <div className="detalle-familiares">
                    <div className="familiares-header">
                      <h5 style={{ margin: 0 }}>Familiares vinculados</h5>
                      <Button
                        variant="success"
                        size="sm"
                        onClick={() => {
                          setShowAgregarFamiliar(true); // Cambia la vista
                          setFamiliarSeleccionado("");
                          setTipoRelacion("");
                          setAgregarNuevo(false);
                        }}
                      >
                        ➕ Agregar familiar
                      </Button>
                    </div>

                    {usuarioSeleccionado.familiares?.length > 0 ? (
                      <Table bordered responsive size="sm" className="mt-3">
                        <thead>
                          <tr>
                            <th>Nombre</th>
                            <th>DNI</th>
                            <th>Relación</th>
                            <th>Acción</th>
                          </tr>
                        </thead>
                        <tbody>
                          {usuarioSeleccionado.familiares.map((f) => (
                            <tr key={f.id_vinculo || f.dni}>
                              <td>{f.nombre} {f.apellido}</td>
                              <td>{f.dni}</td>
                              <td>{f.tipo_relacion}</td>
                              <td>
                                <Button
                                  variant="danger"
                                  size="sm"
                                  onClick={() => desvincularFamiliar(f.id_vinculo)}
                                >
                                  ❌
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    ) : (
                      <p className="text-center mt-3 text-muted">
                        Este usuario no tiene familiares vinculados.
                      </p>
                    )}
                  </div>
                </>
              )}
            </>
          )}
        </Modal.Body>
        
        <Modal.Footer className="justify-content-between">
          <Button variant="secondary" onClick={cerrarModalDetalles}>
            Cerrar
          </Button>

          {/* El footer solo muestra acciones si estamos en la vista de detalles */}
          {usuarioSeleccionado && !showAgregarFamiliar && (
            <div className="detail-actions">
              <Button variant="warning" onClick={() => editarUsuario(usuarioSeleccionado)}>
                📝 Editar
              </Button>
              <Button
                variant={usuarioSeleccionado.estado?.toLowerCase() === "activo" ? "danger" : "success"}
                onClick={() =>
                  suspenderUsuario(usuarioSeleccionado.id_usuario, usuarioSeleccionado.estado?.toLowerCase())
                }
              >
                {usuarioSeleccionado.estado?.toLowerCase() === "activo"
                  ? "🚫 Suspender"
                  : "✅ Activar"}
              </Button>
              <Button
                variant="outline-danger"
                onClick={() => eliminarUsuario(usuarioSeleccionado.id_usuario)}
              >
                🗑️ Eliminar
              </Button>
            </div>
          )}
        </Modal.Footer>
      </Modal>

    </div>
  );
};

export default UsuariosPage;