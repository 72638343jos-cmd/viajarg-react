export default function CampoFormulario({
  id,
  etiqueta,
  valor,
  cambiar,
  tipo = "text",
  obligatorio = false,
  placeholder = "",
  min,
  max
}) {
  return (
    <>
      <label
        htmlFor={id}
        className="form-label fw-bold small"
      >
        {etiqueta}
      </label>

      <input
        id={id}
        type={tipo}
        className="form-control border-2"
        value={valor}
        onChange={(evento) => cambiar(evento.target.value)}
        placeholder={placeholder}
        min={min}
        max={max}
        required={obligatorio}
      />
    </>
  );
}
