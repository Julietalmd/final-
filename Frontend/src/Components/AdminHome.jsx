import React from "react";
import { useNavigate } from "react-router-dom";
import { Users, Stethoscope, Building2, ShieldCheck } from "lucide-react";
import "./AdminHome.css";

const AdminHome = () => {
  const navigate = useNavigate();

  const cards = [
    {
      title: "Usuarios",
      icon: <Users size={50} />,
      path: "/usuarios",
    },
    {
      title: "Médicos",
      icon: <Stethoscope size={50} />,
      path: "/medicos",
    },
    {
      title: "Sectores",
      icon: <Building2 size={50} />,
      path: "/sectores",
    },
    {
      title: "Administradores",
      icon: <ShieldCheck size={50} />,
      path: "/administradores",
    },
  ];

  return (
    <div className="adminhome-container">
      <h1 className="adminhome-title">Panel de Administración General</h1>

      <div className="adminhome-grid">
        {cards.map((card, index) => (
          <div
            key={index}
            className="adminhome-card"
            onClick={() => navigate(card.path)}
          >
            <div className="adminhome-icon">{card.icon}</div>
            <h2 className="adminhome-card-title">{card.title}</h2>
            <p className="adminhome-card-text">
              Ir a la sección {card.title}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminHome;
