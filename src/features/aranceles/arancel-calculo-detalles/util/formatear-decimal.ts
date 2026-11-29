export const formatearDecimal = (valor: string | number | null) => {
  if (valor === null || valor === "") return "0.00";

  const numero = Number(valor);

  return Number.isFinite(numero) ? numero.toFixed(2) : "0.00";
};
