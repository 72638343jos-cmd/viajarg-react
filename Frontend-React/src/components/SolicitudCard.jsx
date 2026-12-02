import { useState } from "react";

const AVATAR = "/assets/img/avatar-viajarg.svg";

function formatearFecha(valor) {
  if (!valor) return "Sin indicar";
  const partes = String(valor).slice(0, 10).split("-");
  return partes.length === 3
    ? `${partes[2]}/${partes[1]}/${partes[0]}`
    : "";
}

export default function SolicitudCard({
  solicitud,
  tipo,
  ocupado,
  onAccion
}) {
  const [fotoRota, setFotoRota] = useState(false);
  const [confirmacion, setConfirmacion] = useState(null);

  const viajero = solicitud.viajero;
  const info = viajero.infoViaje;
  const recibida = tipo === "recibida";

  const acciones = recibida
    ? [
        { id: "confirmado", texto: "Aceptar", clase: "btn-success" },
        { id: "rechazado", texto: "Rechazar", clase: "btn-outline-danger" }
      ]
    : [
        { id: "retirar", texto: "Retirar solicitud", clase: "btn-outline-danger" }
      ];

  function textoConfirmacion() {
    switch (confirmacion) {
      case "confirmado":
        return `¿Querés aceptar el match con ${viajero.nombre}?`;
      case "rechazado":
        return `¿Querés rechazar la solicitud de ${viajero.nombre}?`;
      case "retirar":
        return `¿Querés retirar tu solicitud a ${viajero.nombre}?`;
      default:
        return "";
    }
  }

  return (
    <article className="card rounded-4 border-2 p-3 h-100">
      <div className="d-flex align-items-center gap-3 mb-3">
        <img
          src={
            fotoRota || !viajero.fotoUrl
              ? AVATAR
              : viajero.fotoUrl
          }
          onError={() => setFotoRota(true)}
          alt={`Foto de ${viajero.nombre}`}
          className="rounded-circle object-fit-cover border border-2"
          width="64"
          height="64"
        />

        <div className="flex-grow-1">
          <h3 className="h6 subtitulo-porteno mb-1">
            {viajero.nombre}
            {viajero.edad ? `, ${viajero.edad}` : ""}
          </h3>

          <span className="badge bg-warning text-dark">
            Pendiente
          </span>

          <div className="small text-muted mt-1">
            Solicitud del {formatearFecha(solicitud.fecha)}
          </div>
        </div>
      </div>

      <div className="small border rounded-3 p-2 mb-3">
        <p className="mb-1">
          <strong>Destinos: </strong>
          {info.destinos.join(", ") || "No indicados"}
        </p>

        <p className="mb-1">
          <strong>Fechas: </strong>
          {formatearFecha(info.fechaDesde)}
          {" al "}
          {formatearFecha(info.fechaHasta)}
        </p>

        <p className="mb-1">
          <strong>Presupuesto: </strong>
          {info.presupuesto}
        </p>

        <p className="mb-0">
          <strong>Modalidad: </strong>
          {info.modalidad}
        </p>
      </div>

      <p className="small text-muted mb-3">
        El teléfono solo se muestra después de confirmar el match.
      </p>

      {!confirmacion ? (
        <div className="d-flex flex-wrap gap-2">
          {acciones.map((accion) => (
            <button
              key={accion.id}
              type="button"
              className={`btn btn-sm fw-bold ${accion.clase}`}
              disabled={ocupado}
              onClick={() => setConfirmacion(accion.id)}
            >
              {accion.texto}
            </button>
          ))}
        </div>
      ) : (
        <div className="alert alert-warning mb-0">
          <p className="small fw-semibold mb-2">
            {textoConfirmacion()}
          </p>

          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              disabled={ocupado}
              onClick={() => setConfirmacion(null)}
            >
              Cancelar
            </button>

            <button
              type="button"
              className="btn btn-sm btn-primary"
              disabled={ocupado}
              onClick={async () => {
                const exito = await onAccion(
                  solicitud.id,
                  confirmacion
                );

                if (!exito) {
                  setConfirmacion(null);
                }
              }}
            >
              {ocupado ? "Procesando..." : "Confirmar"}
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
