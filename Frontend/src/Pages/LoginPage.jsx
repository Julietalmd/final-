// src/Pages/LoginPage.jsx
import React, { useState, useContext } from "react";
import { AuthContext } from "../Components/AuthContext";
import { useNavigate } from "react-router-dom";
import "./LoginPage.css";

const LoginPage = () => {
  const { login } = useContext(AuthContext);
  const [emailLogin, setEmailLogin] = useState("");
  const [contraseñaLogin, setContraseñaLogin] = useState("");
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const usuario = await login(emailLogin, contraseñaLogin);

      if (usuario) {
        alert("Inicio de sesión exitoso ✅");
        navigate("/"); // 👈 redirige al Home
      }
    } catch (err) {
      console.error("❌ Error al iniciar sesión:", err);
      setError("Datos incorrectos o error en la conexión.");
    }
  };

  return (
    <div className="login-container">
      <h2>Iniciar sesión</h2>
      <form onSubmit={handleLogin} className="login-form">
        <div className="form-group">
          <label>Email:</label>
          <input
            type="email"
            value={emailLogin}
            onChange={(e) => setEmailLogin(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Contraseña:</label>
          <input
            type="password"
            value={contraseñaLogin}
            onChange={(e) => setContraseñaLogin(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="btn-login">
          Iniciar sesión
        </button>

        {error && <p className="error-message">{error}</p>}
      </form>
    </div>
  );
};

export default LoginPage;
