// src/Components/AuthContext.jsx
import React, { createContext, useState, useEffect } from "react";
import axios from "axios";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [familiares, setFamiliares] = useState([]);
  const [loading, setLoading] = useState(true);

  const login = async (email, contrasena) => {
    try {
      const res = await axios.post("http://localhost:8000/api/usuarios/login", {
        email,
        contrasena,
      });

      if (!res.data || !res.data.usuario) {
        throw new Error(res.data?.error || "Credenciales inválidas");
      }

      const usuario = res.data.usuario;
      setUser(usuario);
      localStorage.setItem("usuario", JSON.stringify(usuario));

      await obtenerFamiliares(usuario.id_usuario);
      return usuario;
    } catch (error) {
      console.error("❌ Error al iniciar sesión:", error);
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    setFamiliares([]);
    localStorage.removeItem("usuario");
  };

  useEffect(() => {
    const storedUser = localStorage.getItem("usuario");
    if (storedUser) {
      try {
        const usuario = JSON.parse(storedUser);
        setUser(usuario);
        obtenerFamiliares(usuario.id_usuario);
      } catch (error) {
        console.error("Error al cargar sesión guardada:", error);
        localStorage.removeItem("usuario");
      }
    }
    setLoading(false);
  }, []);

  const obtenerFamiliares = async (id_usuario) => {
    if (!id_usuario) return;

    try {
      const res = await axios.get(
        `http://localhost:8000/api/familiares/${id_usuario}`
      );
      if (Array.isArray(res.data)) setFamiliares(res.data);
      else setFamiliares([]);
    } catch (error) {
      console.error("❌ Error al obtener familiares:", error);
      setFamiliares([]);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, familiares, login, logout, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
};
