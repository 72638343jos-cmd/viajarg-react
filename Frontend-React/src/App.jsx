import FondoTuristico from "./components/FondoTuristico.jsx";
import { useState } from "react";

import AuthPage from "./pages/AuthPage.jsx";
import Onboarding from "./pages/Onboarding.jsx";
import Dashboard from "./pages/Dashboard.jsx";

import {
  obtenerSesion,
  cerrarSesion
} from "./services/authService.js";

export default function App() {
  const [perfil, setPerfil] = useState(
    () => obtenerSesion()?.perfil || null
  );

  function salir() {
    cerrarSesion();
    sessionStorage.removeItem("viajarg_pestana_activa");
    setPerfil(null);
  }

  const onboardingCompleto = Boolean(
    perfil?.onboardingCompleto ||
    perfil?.perfilCompleto
  );

  return (
    <>
      <FondoTuristico />
      <div className="guarda-patria" />

      {!perfil ? (
        <AuthPage onAutenticado={setPerfil} />
      ) : !onboardingCompleto ? (
        <Onboarding
          perfil={perfil}
          onCompletado={setPerfil}
          onSalir={salir}
        />
      ) : (
        <Dashboard
          perfil={perfil}
          onSalir={salir}
          onPerfilActualizado={setPerfil}
        />
      )}
    </>
  );
}
