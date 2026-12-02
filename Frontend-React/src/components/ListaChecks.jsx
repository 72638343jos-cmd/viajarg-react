export default function ListaChecks({
  opciones,
  seleccionados,
  cambiar,
  columnas = "row-cols-2 row-cols-md-3"
}) {
  function alternar(valor, marcado) {
    if (marcado) {
      cambiar([...seleccionados, valor]);
    } else {
      cambiar(
        seleccionados.filter((actual) => actual !== valor)
      );
    }
  }

  return (
    <div
      className={`row ${columnas} g-2 p-3 bg-light rounded border lista-scroll-checks`}
    >
      {opciones.map((opcion) => (
        <div className="col" key={opcion}>
          <label className="form-check small">
            <input
              type="checkbox"
              className="form-check-input"
              checked={seleccionados.includes(opcion)}
              onChange={(evento) =>
                alternar(opcion, evento.target.checked)
              }
            />
            <span className="form-check-label">
              {opcion}
            </span>
          </label>
        </div>
      ))}
    </div>
  );
}
