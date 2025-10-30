import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./Pages/HomePage";
import LoginPage from "./Pages/LoginPage";
import Header from "./Components/Header";
import TurcapsPage from "./Pages/TurcapsPage";
import AdminHome from "./Components/AdminHome";
import UsuariosPage from "./Pages/UsuariosPage";
import { AuthProvider } from "./Components/AuthContext";

import './App.css';

function App() {
  return (
       <AuthProvider>
      <BrowserRouter>
        <Header />
        <Routes>
          <Route path="/" element={<HomePage />} /> {/* Página principal */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/turcaps" element={<TurcapsPage />} />
          <Route path="/admin" element={<AdminHome />} />
          <Route path="/usuarios" element={<UsuariosPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}


export default App;