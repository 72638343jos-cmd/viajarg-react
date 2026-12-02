import Footer from "../components/Footer.jsx";
import MiPerfil from "./MiPerfil.jsx";
import Solicitudes from "./Solicitudes.jsx";
import MisMatches from "./MisMatches.jsx";
import Descubrir from "./Descubrir.jsx";
import Guardados from "./Guardados.jsx";
import { obtenerContadores } from "../services/contadoresService.js";
import { useEffect, useState } from "react";

import Header from "../components/Header.jsx";
import Hero from "../components/Hero.jsx";
import Tabs, {
  PESTANAS_VALIDAS
} from "../components/Tabs.jsx";

const CLAVE_PESTANA = "viajarg_pestana_activa";
const CLAVE_TEMA = "viajarg_tema_react";

function recuperarPestana() {
  const guardada = sessionStorage.getItem(CLAVE_PESTANA);

  // Compatibilidad con los ID del frontend anterior.
  const identificador = guardada?.replace(/^tab-/, "");

  return PESTANAS_VALIDAS.includes(identificador)
    ? identificador
    : "descubrir";
}

function recuperarTema() {
  return localStorage.getItem(CLAVE_TEMA) === "oscuro"
    ? "oscuro"
    : "claro";
}

// Contenido temporal, hasta migrar cada funcionalidad.
function SeccionPendiente({ titulo, descripcion }) {
  return (
    <section className="marco-filete rounded-4 p-4">
      <h2 className="h4 titulo-fileteado mb-2">
        {titulo}
      </h2>

      {descripcion && (
        <p className="small text-muted mb-3">
          {descripcion}
        </p>
      )}

      <p className="small text-secondary mb-0">
        Estamos migrando esta sección a componentes React.
        Sus funciones se conectarán al backend en los próximos pasos.
      </p>
    </section>
  );
}

function ContenidoPestana({ activa, perfil, onDatosActualizados, onPerfilActualizado }) {
  switch (activa) {
    case "descubrir":
      return (
        <Descubrir
          perfil={perfil}
          onDatosActualizados={onDatosActualizados}
        />
      );

    case "matches":
      return <MisMatches perfil={perfil} />;

    case "solicitudes":
      return (
        <Solicitudes
          perfil={perfil}
          onDatosActualizados={onDatosActualizados}
        />
      );

    case "guardados":
      return (
        <Guardados
          perfil={perfil}
          onDatosActualizados={onDatosActualizados}
        />
      );

    case "perfil":
      return (
        <MiPerfil
          perfil={perfil}
          onPerfilActualizado={onPerfilActualizado}
        />
      );

    default:
      return null;
  }
}

export default function Dashboard({ perfil, onSalir, onPerfilActualizado }) {
  const [activa, setActiva] = useState(recuperarPestana);
  const [tema, setTema] = useState(recuperarTema);
  const [contadores, setContadores] = useState(null);
  const [revision, setRevision] = useState(0);
  const perfilId = perfil?.id || perfil?._id;

  // Consultar nuevamente al cambiar de sección o actualizar datos.
  useEffect(() => {
    let activo = true;

    if (perfilId) {
      obtenerContadores(perfilId)
        .then((resultado) => {
          if (activo) setContadores(resultado);
        })
        .catch((error) => {
          if (activo) {
            console.error("Error al cargar contadores:", error);
            setContadores(null);
          }
        });
    }

    return () => {
      activo = false;
    };
  }, [perfilId, activa, revision]);

  function actualizarContadores() {
    setRevision((anterior) => anterior + 1);
  }

  // React recuerda la pestaña activa.
  useEffect(() => {
    sessionStorage.setItem(
      CLAVE_PESTANA,
      `tab-${activa}`
    );
  }, [activa]);

  // Aplicar el mismo atributo CSS que usa ViajARG original.
  useEffect(() => {
    document.body.dataset.tema = tema;
    localStorage.setItem(CLAVE_TEMA, tema);
  }, [tema]);

  function cambiarTema() {
    setTema((actual) =>
      actual === "oscuro" ? "claro" : "oscuro"
    );
  }

  function salir() {
    sessionStorage.removeItem(CLAVE_PESTANA);
    onSalir();
  }

  return (
    <div className="d-flex flex-column flex-grow-1">
      <Header
        perfil={perfil}
        tema={tema}
        onCambiarTema={cambiarTema}
        onSalir={salir}
        onInicio={() => setActiva("descubrir")}
      />

      <Hero />

      <main className="container mb-5 flex-grow-1">
        <Tabs
          activa={activa}
          onCambiar={setActiva}
          contadores={contadores}
        />

        <div
          className="tab-content"
          id={`vista-${activa}`}
          role="tabpanel"
          aria-labelledby={`tab-${activa}`}
        >
          <ContenidoPestana
            activa={activa}
            perfil={perfil}
            onDatosActualizados={actualizarContadores}
            onPerfilActualizado={onPerfilActualizado}
          />
        </div>
      </main>

      <Footer />
    </div>
  );
}
