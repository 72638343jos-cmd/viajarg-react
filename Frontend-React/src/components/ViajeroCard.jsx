import { useState } from "react";

const FOTO_ALTERNATIVA = "/assets/img/avatar-viajarg.svg";

function formatearFecha(fecha) {
  if (!fecha) return "Sin indicar";

  const partes = fecha.split("-");

  return partes.length === 3
    ? `${partes[2]}/${partes[1]}/${partes[0]}`
    : fecha;
}

function Modal({ titulo, onCerrar, children }) {
  return (
    <>
      <div
        className="modal d-block"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title h5 titulo-fileteado">
                {titulo}
              </h2>
              <button
                type="button"
                className="btn-close"
                aria-label="Cerrar"
                onClick={onCerrar}
              />
            </div>
            <div className="modal-body">{children}</div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" />
    </>
  );
}

export default function ViajeroCard({
  viajero,
  guardado,
  ocupado,
  onGuardar,
  onMatch
}) {
  const [expandido, setExpandido] = useState(false);
  const [verCompleto, setVerCompleto] = useState(false);
  const [confirmarMatch, setConfirmarMatch] = useState(false);
  const [fotoRota, setFotoRota] = useState(false);

  const info = viajero.infoViaje;
  const porcentaje = viajero.compatibilidad;

  const residencia = [viajero.ciudad, viajero.provincia]
    .filter(Boolean)
    .join(", ") || "Residencia no indicada";

  const nombre = viajero.edad
    ? `${viajero.nombre}, ${viajero.edad}`
    : viajero.nombre;

  return (
    <article className="marco-filete rounded-4 p-3 h-100 bg-white">
      <div className="position-relative mb-3">
        <img
          src={
            !fotoRota && viajero.fotoUrl
              ? viajero.fotoUrl
              : FOTO_ALTERNATIVA
          }
          alt={`Foto de ${viajero.nombre}`}
          onError={() => setFotoRota(true)}
          className="w-100 rounded-3 object-fit-cover border border-2"
          style={{ height: 270 }}
        />

        <span className="badge bg-warning text-dark position-absolute top-0 start-0 m-2">
          DESTINO: {(info.destinos[0] || "A definir").toUpperCase()}
        </span>

        <div className="mt-2">
          <h3 className="h5 subtitulo-porteno mb-0">
            {nombre}
          </h3>
          <p className="small text-muted mb-0">
            {residencia}
          </p>
        </div>
      </div>

      <div className="d-flex justify-content-between align-items-center mb-1">
        <strong className="small">Afinidad de Match</strong>
        <strong className="small">{porcentaje}%</strong>
      </div>

      <div
        className="progress border border-primary mb-3"
        role="progressbar"
        aria-label="Afinidad"
        aria-valuenow={porcentaje}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="progress-bar bg-info"
          style={{ width: `${porcentaje}%` }}
        />
      </div>

      <div className="d-flex justify-content-between mb-2 gap-2">
        <button
          type="button"
          className="btn btn-link link-patrio fw-bold small p-0"
          onClick={() => setExpandido((actual) => !actual)}
          aria-expanded={expandido}
        >
          {expandido ? "Ocultar detalles ▲" : "Ver más detalles ▼"}
        </button>

        <button
          type="button"
          className="btn btn-link link-patrio fw-bold small p-0"
          onClick={() => setVerCompleto(true)}
        >
          Perfil completo →
        </button>
      </div>

      {expandido && (
        <div className="border rounded p-2 small mb-3">
          <p className="mb-1">
            <strong>Destinos:</strong> {info.destinos.join(", ") || "A definir"}
          </p>
          <p className="mb-1">
            <strong>Fechas:</strong> {formatearFecha(info.fechaDesde)}
            {" al "} {formatearFecha(info.fechaHasta)}
          </p>
          <p className="mb-1">
            <strong>Presupuesto:</strong> {info.presupuesto}
          </p>
          <p className="mb-0">
            <strong>Modalidad:</strong> {info.modalidad}
          </p>
        </div>
      )}

      <div className="d-flex gap-2">
        <button
          type="button"
          className="btn btn-celeste-oro flex-grow-1 fw-bold"
          disabled={ocupado}
          onClick={() => setConfirmarMatch(true)}
        >
          Hacer Match
        </button>

        <button
          type="button"
          className={`btn fw-bold ${guardado ? "btn-warning" : "btn-outline-warning"}`}
          disabled={ocupado}
          onClick={() => onGuardar(viajero.id)}
        >
          {guardado ? "Guardado" : "Guardar"}
        </button>
      </div>

      {verCompleto && (
        <Modal
          titulo={`Perfil de ${viajero.nombre}`}
          onCerrar={() => setVerCompleto(false)}
        >
          <p><strong>Residencia:</strong> {residencia}</p>
          <p><strong>Edad:</strong> {viajero.edad ?? "No indicada"}</p>
          <p><strong>Empleo:</strong> {viajero.empleo || "No indicado"}</p>
          <p><strong>Idiomas:</strong> {viajero.idiomas || "No indicados"}</p>
          <p><strong>Presentación:</strong> {viajero.bio || "Sin descripción"}</p>
          <p><strong>Hobbies:</strong> {viajero.hobbys.join(", ") || "No indicados"}</p>
          <p><strong>Destinos:</strong> {info.destinos.join(", ") || "No indicados"}</p>
          <p><strong>Modalidad:</strong> {info.modalidad}</p>
          <p><strong>Presupuesto:</strong> {info.presupuesto}</p>
          <p>
            <strong>Fechas:</strong> {formatearFecha(info.fechaDesde)}
            {" al "} {formatearFecha(info.fechaHasta)}
          </p>
          <p className="small text-muted mb-0">
            El teléfono solo estará disponible cuando exista
            un match confirmado.
          </p>
        </Modal>
      )}

      {confirmarMatch && (
        <Modal
          titulo="Conectar y Pedir Match"
          onCerrar={() => !ocupado && setConfirmarMatch(false)}
        >
          <p>
            ¿Querés enviar una solicitud de match a
            {" "}<strong>{viajero.nombre}</strong>?
          </p>

          <div className="d-flex gap-2 justify-content-end">
            <button
              type="button"
              className="btn btn-outline-secondary"
              disabled={ocupado}
              onClick={() => setConfirmarMatch(false)}
            >
              Cancelar
            </button>

            <button
              type="button"
              className="btn btn-celeste-oro"
              disabled={ocupado}
              onClick={() => onMatch(viajero.id)}
            >
              {ocupado ? "Enviando..." : "Enviar solicitud"}
            </button>
          </div>
        </Modal>
      )}
    </article>
  );
}
