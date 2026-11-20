/** Devuelve la fecha local del navegador en formato YYYY-MM-DD. */
export function obtenerFechaActualLocal(): string {
  const ahora = new Date();
  const fechaLocal = new Date(
    ahora.getTime() - ahora.getTimezoneOffset() * 60_000,
  );

  return fechaLocal.toISOString().slice(0, 10);
}
