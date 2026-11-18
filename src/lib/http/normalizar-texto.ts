const BYTES_WINDOWS_1252 = new Map<number, number>([
  [0x20ac, 0x80], [0x201a, 0x82], [0x0192, 0x83], [0x201e, 0x84],
  [0x2026, 0x85], [0x2020, 0x86], [0x2021, 0x87], [0x02c6, 0x88],
  [0x2030, 0x89], [0x0160, 0x8a], [0x2039, 0x8b], [0x0152, 0x8c],
  [0x017d, 0x8e], [0x2018, 0x91], [0x2019, 0x92], [0x201c, 0x93],
  [0x201d, 0x94], [0x2022, 0x95], [0x2013, 0x96], [0x2014, 0x97],
  [0x02dc, 0x98], [0x2122, 0x99], [0x0161, 0x9a], [0x203a, 0x9b],
  [0x0153, 0x9c], [0x017e, 0x9e], [0x0178, 0x9f],
]);

const SECUENCIA_MOJIBAKE = /(?:Ã[\u0080-\u00ff\u0192]|Â[\u00a0-\u00ff]|â.{2}|ð.{3})/gu;

function byteWindows1252(caracter: string): number | undefined {
  const codigo = caracter.codePointAt(0);
  if (codigo === undefined) return undefined;
  if (codigo <= 0xff) return codigo;
  return BYTES_WINDOWS_1252.get(codigo);
}

function repararSecuencia(secuencia: string): string {
  const bytes: number[] = [];
  for (const caracter of secuencia) {
    const byte = byteWindows1252(caracter);
    if (byte === undefined) return secuencia;
    bytes.push(byte);
  }

  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(bytes));
  } catch {
    return secuencia;
  }
}

/** Corrige texto UTF-8 que fue interpretado previamente como Windows-1252. */
export function normalizarTexto(valor: string): string {
  let resultado = valor;
  // Dos pasadas también reparan texto que fue codificado dos veces.
  for (let pasada = 0; pasada < 2; pasada += 1) {
    const reparado = resultado.replace(SECUENCIA_MOJIBAKE, repararSecuencia);
    if (reparado === resultado) break;
    resultado = reparado;
  }
  return resultado;
}

/** Aplica la corrección a todos los textos de una respuesta JSON. */
export function normalizarRespuesta<T>(valor: T): T {
  if (typeof valor === "string") return normalizarTexto(valor) as T;
  if (Array.isArray(valor)) return valor.map(normalizarRespuesta) as T;
  if (valor && typeof valor === "object") {
    const entradas = Object.entries(valor).map(([clave, contenido]) => [
      clave,
      normalizarRespuesta(contenido),
    ]);
    return Object.fromEntries(entradas) as T;
  }
  return valor;
}
