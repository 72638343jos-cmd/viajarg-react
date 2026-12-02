import { useEffect, useState } from "react";

import {
  obtenerMatchesConfirmados
} from "../services/matchesService.js";

const AVATAR = "/assets/img/avatar-viajarg.svg";

function fechaArgentina(valor) {
  if (!valor) return "";

  const partes = String(valor).slice(0, 10).split("-");

  return partes.length === 3
    ? `${partes[2]}/${partes[1]}/${partes[0]}`
    : "";
}

function FilaDetalle({ titulo, contenido }) {
  return (
    <div className="d-flex flex-wrap gap-2 align-items-start border-bottom py-2">
      <strong className="small" style={{ minWidth: 90 }}>
        {titulo}
      </strong>
      <span className="small">
        {contenido || "No indicado"}
      </span>
    </div>
  );
}

function MatchConfirmadoCard({ match }) {
  const [fotoAlternativa, setFotoAlternativa] = useState(false);

  const { viajero, telefono, compatibilidad } = match;
  const info = viajero.infoViaje;

  const nombre = viajero.edad
    ? `${viajero.nombre}, ${viajero.edad}`
    : viajero.nombre;

  const residencia = [
    viajero.ciudad,
    viajero.provincia
  ].filter(Boolean).join(", ") || "Residencia no indicada";

  const fechas = info.fechaDesde && info.fechaHasta
    ? `${fechaArgentina(info.fechaDesde)} al ${fechaArgentina(info.fechaHasta)}`
    : "No indicadas";

  return (
    <article className="card h-100 border-2 rounded-4 p-3 card-match-destacada">
      <div className="d-flex align-items-center gap-3 mb-3">
        <img
          src={
            !fotoAlternativa && viajero.fotoUrl
              ? viajero.fotoUrl
              : AVATAR
          }
          onError={() => setFotoAlternativa(true)}
          alt={`Foto de ${viajero.nombre}`}
          className="rounded-circle object-fit-cover border border-2 avatar-match"
          width="70"
          height="70"
        />

        <div>
          <h3 className="h5 subtitulo-porteno mb-1">
            {nombre}
          </h3>

          <p className="small text-muted mb-1">
            {residencia}
            {match.fecha && (
              <> · Match {fechaArgentina(match.fecha)}</>
            )}
          </p>

          {compatibilidad !== null && (
            <span className="badge bg-success">
              {compatibilidad}% afín
            </span>
          )}
        </div>
      </div>

      <div className="border rounded-3 p-2 mb-3">
        <FilaDetalle
          titulo="Destinos"
          contenido={info.destinos.join(", ")}
        />
        <FilaDetalle
          titulo="Fechas"
          contenido={fechas}
        />
        <FilaDetalle
          titulo="Presupuesto"
          contenido={info.presupuesto}
        />
        <FilaDetalle
          titulo="Modalidad"
          contenido={info.modalidad}
        />
      </div>

      <div className="alert alert-success border border-success border-2 mb-0 fw-semibold small">
        📞 Teléfono: {telefono || "No disponible"}
      </div>
    </article>
  );
}

export default function MisMatches({ perfil }) {
  const perfilId = perfil?.id || perfil?._id;

  const [matches, setMatches] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;

    async function cargar() {
      setCargando(true);
      setError("");

      try {
        const lista = await obtenerMatchesConfirmados(perfilId);

        if (activo) {
          setMatches(lista);
        }
      } catch (err) {
        if (activo) {
          setError(err.message);
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    if (perfilId) {
      cargar();
    }

    return () => {
      activo = false;
    };
  }, [perfilId]);

  return (
    <section className="marco-filete rounded-4 p-4">
      <h2 className="h4 titulo-fileteado mb-1">
        Tus Matches de Ruta
      </h2>

      <p className="small text-muted mb-4">
        ¡Ya conectaron! Acá tenés acceso directo a su número
        de teléfono para charlar y coordinar el viaje.
      </p>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {cargando ? (
        <p className="text-muted">
          Cargando matches confirmados...
        </p>
      ) : matches.length === 0 ? (
        <div className="alert alert-light border text-center mb-0">
          Todavía no tenés matches confirmados.
          Explorá viajeros compatibles y enviá una solicitud.
        </div>
      ) : (
        <div className="row g-4">
          {matches.map((match) => (
            <div className="col-lg-6" key={match.id}>
              <MatchConfirmadoCard match={match} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
