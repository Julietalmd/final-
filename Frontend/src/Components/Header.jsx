import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "./AuthContext";
import "./Header.css";

function Header() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [menuUserOpen, setMenuUserOpen] = useState(false);
  const [menuServiciosOpen, setMenuServiciosOpen] = useState(false);

  const toggleUserMenu = () => setMenuUserOpen(!menuUserOpen);
  const toggleServiciosMenu = () => setMenuServiciosOpen(!menuServiciosOpen);
  const closeMenus = () => {
    setMenuUserOpen(false);
    setMenuServiciosOpen(false);
  };

  return (
    <header className="clinic-header">
      <div className="header-content">
        <h1 className="header-logo">
          <Link to="/">MBRS</Link>
        </h1>

        <div className="header-right">
          {/* 🔹 Menú Servicios */}
          <div className="menu-section">
            <div className="menu-trigger" onClick={toggleServiciosMenu}>
              <span className="menu-title">Servicios</span>
            </div>

            {menuServiciosOpen && (
              <div className="dropdown-menu">
                <Link to="/servicio/trailers" onClick={closeMenus}>
                  Trailers
                </Link>
                <Link to="/servicio/mirada-al-futuro" onClick={closeMenus}>
                  Mirada al Futuro
                </Link>
                <Link to="/servicio/garrafa-social" onClick={closeMenus}>
                  Garrafa Social
                </Link>
                <Link to="/servicio/caps" onClick={closeMenus}>
                  CAPS
                </Link>
              </div>
            )}
          </div>

          {/* 🔹 Botón solo visible si el usuario es admin_general */}
          {user?.rol === "admin_general" && (
            <button
              onClick={() => navigate("/admin")}
              className="btn-admin"
              style={{
                backgroundColor: "#1e90ff",
                color: "white",
                border: "none",
                borderRadius: "8px",
                padding: "8px 16px",
                fontWeight: "bold",
                cursor: "pointer",
                marginRight: "15px",
              }}
              onMouseOver={(e) =>
                (e.target.style.backgroundColor = "#0077cc")
              }
              onMouseOut={(e) =>
                (e.target.style.backgroundColor = "#1e90ff")
              }
            >
              Administración ⚙️
            </button>
          )}

          {/* 🔹 Usuario logueado o botón login */}
          {user ? (
            <div className="user-section">
              <div className="user-info" onClick={toggleUserMenu}>
                <img
                  src="/user-icon.png"
                  alt="Usuario"
                  className="user-photo"
                />
                <span className="user-name">{user.nombre || user.usuario}</span>
              </div>

              {menuUserOpen && (
                <div className="dropdown-menu">
                  <Link to="/perfil" onClick={closeMenus}>
                    Datos personales
                  </Link>
                  <Link to="/familiares" onClick={closeMenus}>
                    Grupo familiar
                  </Link>
                  <button onClick={logout}>Cerrar sesión</button>
                </div>
              )}
            </div>
          ) : (
            <nav className="header-nav">
              <Link to="/login" className="nav-link">
                Iniciar sesión
              </Link>
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
