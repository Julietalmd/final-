// src/Pages/TurcapsPage.jsx
// Sistema de turnos con backend y AuthContext real.

import React, { useState, useMemo, useContext, useEffect } from "react";
import axios from "axios";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import es from "date-fns/locale/es";
import { format } from "date-fns";
import "./TurcapsPage.css";
import { AuthContext } from "../Components/AuthContext";

// ------------------------------------------------------------------------
// --- DATOS MOCK SOLO PARA EJEMPLO DE INTERFAZ (NO BACKEND) ---
// ------------------------------------------------------------------------
const MOCK_MEDICOS = [
  {
    id: 1,
    nombre: "Dr. Jorge López",
    especialidad: "Medicina General",
    turnos: {
      "2025-10-28": ["08:00", "09:00", "10:00"],
      "2025-10-29": ["14:00", "15:00", "16:00"],
    },
    clinica: "Av. Avellaneda 856, Barrio Sur",
    telefono: "(0381) 456-7890",
    horario: "Lun a Vie: 8:00 - 18:00",
  },
  {
    id: 2,
    nombre: "Dra. María García",
    especialidad: "Pediatría",
    turnos: {
      "2025-10-28": ["11:00", "12:00"],
      "2025-10-30": ["16:00", "17:00"],
    },
    clinica: "Calle Falsa 123",
    telefono: "(0381) 999-0000",
    horario: "Lun a Vie: 9:00 - 17:00",
  },
];

const MOCK_TURNOS_GLOBALES = {
  "2025-10-28": {
    "08:00": "Dr. Jorge López",
    "09:00": "Dr. Jorge López",
    "11:00": "Dra. María García",
  },
  "2025-10-29": { "14:00": "Dr. Jorge López", "15:00": "Dr. Jorge López" },
  "2025-10-30": { "16:00": "Dra. María García" },
};

// ------------------------------------------------------------------------
// --- COMPONENTE PRINCIPAL ---
// ------------------------------------------------------------------------

const TurcapsPage = () => {
  const [step, setStep] = useState("inicio");
  const [reserva, setReserva] = useState({
    flujo: null,
    medico: null,
    fecha: null,
    hora: null,
    paciente: null,
  });
  const [tempMedicoId, setTempMedicoId] = useState(null);
  const { user } = useContext(AuthContext);

  const familiares = user?.familiares || [];
  const grupoFamiliar = useMemo(
    () => [{ ...user, id: user?.id_usuario }, ...familiares],
    [user, familiares]
  );

  // ------------------------------------------------------------------------
  // --- HANDLERS PRINCIPALES ---
  // ------------------------------------------------------------------------

  const handleSeleccionarFlujo = (flujo) => {
    setReserva((prev) => ({ ...prev, flujo, fecha: null, hora: null, paciente: null }));

    if (flujo === "global") {
      setReserva((prev) => ({ ...prev, medico: null }));
      setStep("calendario");
    } else if (flujo === "medico" && tempMedicoId) {
      const medicoSeleccionado = MOCK_MEDICOS.find(
        (m) => m.id === parseInt(tempMedicoId)
      );
      setReserva((prev) => ({
        ...prev,
        medico: medicoSeleccionado,
        flujo: "medico",
      }));
      setStep("calendario");
    }
  };

  const handleSeleccionarFechaHora = (fecha, hora, medicoGlobal = null) => {
    setReserva((prev) => ({
      ...prev,
      fecha,
      hora,
      medico:
        prev.flujo === "global"
          ? MOCK_MEDICOS.find((m) => m.nombre === medicoGlobal)
          : prev.medico,
    }));
    setStep("personal");
  };

  const handleSeleccionarPaciente = (paciente) => {
    setReserva((prev) => ({ ...prev, paciente }));
    setStep("confirmar");
  };

  const handleConfirmarTurno = async () => {
    try {
      const turnoData = {
        id_usuario: user?.id_usuario,
        id_familiar:
          reserva.paciente?.id !== user?.id_usuario
            ? reserva.paciente?.id
            : null,
        id_medico: reserva.medico?.id,
        dia: format(reserva.fecha, "yyyy-MM-dd"),
        hora: reserva.hora,
        observaciones: "",
      };

      await axios.post("http://localhost:3001/turnos_caps", turnoData);
      alert(
        `✅ Turno CONFIRMADO para ${reserva.paciente.nombre} con ${reserva.medico.nombre} el ${reserva.fecha.toLocaleDateString()} a las ${reserva.hora}.`
      );
      setStep("finalizado");
    } catch (error) {
      console.error("Error al guardar turno:", error);
      alert("❌ Error al confirmar el turno. Intenta nuevamente.");
    }
  };

  const handleBackToInicio = () => {
    setTempMedicoId(null);
    setStep("inicio");
  };

  // ------------------------------------------------------------------------
  // --- PASOS DEL FLUJO ---
  // ------------------------------------------------------------------------

  const Paso1_SeleccionFlujo = () => (
    <div style={{ textAlign: "center", padding: "20px" }}>
      <h2 style={{ color: "#00bcd4", marginBottom: "30px" }}>
        Selecciona el Flujo de Reserva
      </h2>

      <div style={{ display: "flex", gap: "40px", justifyContent: "center" }}>
        {/* RECTÁNGULO 1: TODOS LOS TURNOS DISPONIBLES */}
        <div
          onClick={() => handleSeleccionarFlujo("global")}
          style={{
            border: "2px solid #a8e6cf",
            padding: "30px",
            borderRadius: "10px",
            cursor: "pointer",
            boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
            width: "300px",
            transition: "transform 0.2s",
          }}
          className="flujo-card"
        >
          <h3>📅 Todos los Turnos Disponibles</h3>
          <p>Ver todas las horas disponibles con cualquier médico.</p>
        </div>

        {/* RECTÁNGULO 2: MÉDICOS DISPONIBLES */}
        <div
          style={{
            border: "2px solid #00bcd4",
            padding: "30px",
            borderRadius: "10px",
            width: "300px",
          }}
          className="flujo-card"
        >
          <h3>🩺 Médicos Disponibles</h3>
          <p>Buscar un médico específico por nombre o especialidad.</p>

          <select
            onChange={(e) => setTempMedicoId(e.target.value)}
            value={tempMedicoId || ""}
            style={{
              marginTop: "15px",
              padding: "8px",
              width: "100%",
              borderRadius: "5px",
            }}
          >
            <option value="">-- Selecciona un Médico --</option>
            {MOCK_MEDICOS.map((med) => (
              <option key={med.id} value={med.id}>
                {med.nombre} ({med.especialidad})
              </option>
            ))}
          </select>
          <button
            onClick={() => handleSeleccionarFlujo("medico")}
            disabled={!tempMedicoId}
            className="boton-principal"
            style={{ marginTop: "15px" }}
          >
            Seleccionar Médico
          </button>
        </div>
      </div>
    </div>
  );

  const Paso2_SeleccionTurno = () => {
    const [fechaSeleccionada, setFechaSeleccionada] = useState(reserva.fecha);
    const [horaSeleccionada, setHoraSeleccionada] = useState(reserva.hora);

    const fuenteTurnos = useMemo(() => {
      if (reserva.flujo === "medico" && reserva.medico?.turnos) {
        return reserva.medico.turnos;
      }
      return MOCK_TURNOS_GLOBALES;
    }, [reserva]);

    const horariosDelDia = useMemo(() => {
      if (!fechaSeleccionada) return [];
      const fechaKey = format(fechaSeleccionada, "yyyy-MM-dd");
      if (reserva.flujo === "global") {
        const horarios = fuenteTurnos[fechaKey];
        if (!horarios) return [];
        return Object.keys(horarios).map((hora) => ({
          hora,
          medico: horarios[hora],
        }));
      }
      return fuenteTurnos[fechaKey] || [];
    }, [fechaSeleccionada, fuenteTurnos, reserva.flujo]);

    const handleSiguiente = () => {
      if (fechaSeleccionada && horaSeleccionada) {
        let medicoGlobal = null;
        if (reserva.flujo === "global") {
          const fechaKey = format(fechaSeleccionada, "yyyy-MM-dd");
          medicoGlobal = MOCK_TURNOS_GLOBALES[fechaKey][horaSeleccionada];
        }
        handleSeleccionarFechaHora(
          fechaSeleccionada,
          horaSeleccionada,
          medicoGlobal
        );
      } else {
        alert("Por favor selecciona una fecha y una hora.");
      }
    };

    return (
      <div style={{ padding: "20px" }}>
        {reserva.flujo === "medico" && reserva.medico && (
          <div style={{ marginBottom: "20px" }}>
            <h3>Dr. {reserva.medico.nombre}</h3>
            <p>Especialidad: {reserva.medico.especialidad}</p>
            <p>📍 {reserva.medico.clinica} | 📞 {reserva.medico.telefono}</p>
            <p>⏲️ {reserva.medico.horario}</p>
          </div>
        )}

        <h3>Selecciona Fecha y Hora</h3>

        <div className="paneles-fecha-hora">
          <DayPicker
            locale={es}
            mode="single"
            selected={fechaSeleccionada}
            onSelect={setFechaSeleccionada}
            showOutsideDays
          />

          <div className="panel-hora">
            {fechaSeleccionada && horariosDelDia.length > 0 && (
              <div className="lista-horarios">
                {horariosDelDia.map((item) => {
                  const hora = reserva.flujo === "global" ? item.hora : item;
                  const medicoInfo =
                    reserva.flujo === "global" ? ` (${item.medico})` : "";
                  return (
                    <button
                      key={hora}
                      className={`boton-hora ${
                        hora === horaSeleccionada ? "seleccionada" : ""
                      }`}
                      onClick={() => setHoraSeleccionada(hora)}
                    >
                      {hora} {medicoInfo}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <button onClick={handleBackToInicio} className="boton-secundario">
            Anterior
          </button>
          <button
            onClick={handleSiguiente}
            className="boton-principal"
            disabled={!fechaSeleccionada || !horaSeleccionada}
          >
            Siguiente
          </button>
        </div>
      </div>
    );
  };

  const Paso3_SeleccionPaciente = () => (
    <div style={{ padding: "20px" }}>
      <h3>👤 Datos del Paciente</h3>
      <p>Selecciona quién tomará el turno</p>
      <div className="lista-pacientes">
        {grupoFamiliar.map((p) => (
          <button
            key={p.id}
            onClick={() => handleSeleccionarPaciente(p)}
            className={`paciente-card ${
              reserva.paciente?.id === p.id ? "seleccionado" : ""
            }`}
          >
            {p.nombre} {p.apellido}
          </button>
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <button onClick={() => setStep("calendario")} className="boton-secundario">
          Anterior
        </button>
        <button
          onClick={() => handleSeleccionarPaciente(reserva.paciente)}
          className="boton-principal"
          disabled={!reserva.paciente}
        >
          Siguiente
        </button>
      </div>
    </div>
  );

  const Paso4_Confirmacion = () => (
    <div style={{ padding: "20px", textAlign: "center" }}>
      <h2>⭐ Confirmar Turno</h2>
      <div
        style={{
          margin: "30px auto",
          maxWidth: "400px",
          border: "2px solid #00bcd4",
          padding: "20px",
          borderRadius: "10px",
          backgroundColor: "#f1f8e9",
          textAlign: "left",
        }}
      >
        <p>Médico: <strong>{reserva.medico?.nombre}</strong></p>
        <p>Especialidad: <strong>{reserva.medico?.especialidad}</strong></p>
        <p>Fecha: <strong>{reserva.fecha?.toLocaleDateString()}</strong></p>
        <p>Hora: <strong>{reserva.hora}</strong></p>
        <hr />
        <p>Paciente: <strong>{reserva.paciente?.nombre}</strong></p>
      </div>
      <button
        onClick={() => setStep("personal")}
        className="boton-secundario"
        style={{ marginRight: "10px" }}
      >
        Volver
      </button>
      <button onClick={handleConfirmarTurno} className="boton-principal">
        Confirmar Turno
      </button>
    </div>
  );

  const Paso5_Finalizado = () => (
    <div style={{ textAlign: "center", padding: "50px" }}>
      <h2>✅ Turno Reservado Exitosamente</h2>
      <button onClick={handleBackToInicio} className="boton-principal">
        Volver al inicio
      </button>
    </div>
  );

  // ------------------------------------------------------------------------
  // --- RENDER ---
  // ------------------------------------------------------------------------
  return (
    <div className="turcaps-panel-principal home-container">
      <h1 style={{ textAlign: "center", color: "#5d4037" }}>CAPS</h1>
      {step === "inicio" && <Paso1_SeleccionFlujo />}
      {step === "calendario" && <Paso2_SeleccionTurno />}
      {step === "personal" && <Paso3_SeleccionPaciente />}
      {step === "confirmar" && <Paso4_Confirmacion />}
      {step === "finalizado" && <Paso5_Finalizado />}
    </div>
  );
};

export default TurcapsPage;
