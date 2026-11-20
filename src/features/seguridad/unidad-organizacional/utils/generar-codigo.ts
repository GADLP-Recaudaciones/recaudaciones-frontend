
/**
 * GENERADOR DE CÓDIGOS DE UNIDADES ORGANIZACIONALES
 *
 * Compatible con:
 * - Gobernación
 * - Secretaría
 * - Dirección
 * - Unidad
 * - Departamento
 * - Coordinación
 * - División
 * - Área
 * - Cualquier tipo de unidad futura.
 *
 * Características:
 * - Generación mediante iniciales.
 * - Conservación de palabras únicas y siglas.
 * - Eliminación de conectores.
 * - Eliminación de tildes y caracteres especiales.
 * - Prefijo automático según el tipo.
 * - Máximo de 30 caracteres.
 * - Verificación de duplicados mediante callback.
 * - Sugerencia de correlativos.
 * - Normalización de códigos manuales.
 */

const MAX_CODIGO = 30;

const CONECTORES = new Set([
  "DE", "DEL", "LA", "LAS",
  "EL", "LOS", "Y", "E", "O",
  "A", "AL", "EN", "CON",
  "POR", "PARA", "UN", "UNA",
  "UNOS", "UNAS",
]);

/**
 * Normaliza cualquier texto.
 */
export function normalizarTexto(valor: string): string {
  return valor
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Normaliza códigos manuales.
 */
export function normalizarCodigo(codigo: string): string {
  return normalizarTexto(codigo).replace(/\s+/g, "");
}

/**
 * Obtiene palabras significativas.
 */
function obtenerPalabras(texto: string): string[] {
  return normalizarTexto(texto)
    .split(" ")
    .filter(Boolean)
    .filter((palabra) => !CONECTORES.has(palabra));
}

/**
 * Obtiene el prefijo del tipo.
 *
 * DIRECCIÓN     -> D
 * UNIDAD        -> U
 * SECRETARÍA    -> S
 * GOBERNACIÓN   -> G
 * DEPARTAMENTO  -> D
 * COORDINACIÓN  -> C
 *
 * También funciona con tipos futuros.
 */
function obtenerPrefijo(tipo: string): string {
  const palabras = obtenerPalabras(tipo);

  return palabras
    .map((palabra) => palabra[0])
    .join("");
}

/**
 * Quita el tipo del inicio del nombre cuando coincide.
 */
function eliminarTipoDelNombre(
  nombre: string,
  tipo: string
): string {
  const nombreNormalizado = normalizarTexto(nombre);
  const tipoNormalizado = normalizarTexto(tipo);

  if (!nombreNormalizado || !tipoNormalizado) {
    return nombreNormalizado;
  }

  if (nombreNormalizado === tipoNormalizado) {
    return "";
  }

  if (nombreNormalizado.startsWith(tipoNormalizado + " ")) {
    return nombreNormalizado
      .slice(tipoNormalizado.length)
      .trim();
  }

  return nombreNormalizado;
}

/**
 * GENERA EL CÓDIGO BASE.
 *
 * Ejemplos:
 *
 * DIRECCIÓN DE GESTIÓN AMBIENTAL -> DGA
 * DIRECCIÓN DE CODEPEDIS -> DCODEPEDIS
 * DIRECCIÓN DE GESTIÓN HOSPITALARIA -> DGH
 * UNIDAD DE TESORERÍA Y RECAUDACIONES -> UTR
 * DEPARTAMENTO DE RECURSOS HUMANOS -> DRH
 */
export function generarCodigo(
  nombre: string,
  tipo: string,
  max: number = MAX_CODIGO
): string {
  if (!Number.isInteger(max) || max < 1) {
    throw new Error("El máximo debe ser un entero positivo.");
  }

  const prefijo = obtenerPrefijo(tipo);

  if (!prefijo) {
    return "";
  }

  const nombreSinTipo = eliminarTipoDelNombre(nombre, tipo);
  const palabras = obtenerPalabras(nombreSinTipo);

  if (palabras.length === 0) {
    return prefijo.slice(0, max);
  }

  let cuerpo: string;

  if (palabras.length === 1) {
    cuerpo = palabras[0];
  } else {
    cuerpo = palabras.map((palabra) => palabra[0]).join("");
  }

  return (prefijo + cuerpo).slice(0, max);
}

/**
 * OPCIONES PARA BUSCAR CÓDIGOS DISPONIBLES.
 */
interface OpcionesCodigo {
  nombre: string;
  tipo: string;

  /**
   * Consulta si el código ya existe en la BD.
   * Debe excluir registros eliminados lógicamente
   * según las reglas de tu sistema.
   */
  existeCodigo: (codigo: string) => Promise<boolean>;

  /**
   * Longitud máxima.
   */
  max?: number;
}

/**
 * SUGIERE UN CÓDIGO DISPONIBLE.
 *
 * Primero intenta el código base.
 * Si existe, prueba:
 *
 * DGA
 * DGA01
 * DGA02
 * DGA03
 *
 * La consulta se realiza contra la base de datos.
 */
export async function sugerirCodigoDisponible({
  nombre,
  tipo,
  existeCodigo,
  max = MAX_CODIGO,
}: OpcionesCodigo): Promise<string> {
  const base = generarCodigo(nombre, tipo, max);

  if (!base) {
    throw new Error(
      "No se pudo generar el código. Verifique el nombre y tipo."
    );
  }

  // Primera opción: código original.
  if (!(await existeCodigo(base))) {
    return base;
  }

  // Buscar correlativo disponible.
  for (let numero = 1; ; numero++) {
    const sufijo = String(numero).padStart(2, "0");

    if (sufijo.length >= max) {
      throw new Error(
        "No existen más códigos disponibles dentro del límite establecido."
      );
    }

    const codigo = (
      base.slice(0, max - sufijo.length) + sufijo
    );

    if (!(await existeCodigo(codigo))) {
      return codigo;
    }
  }
}

/**
 * VALIDA UN CÓDIGO MANUAL.
 *
 * Normaliza y verifica que no esté ocupado.
 */
export async function validarCodigoManual(
  codigo: string,
  existeCodigo: (codigo: string) => Promise<boolean>,
  max: number = MAX_CODIGO
): Promise<{
  codigo: string;
  valido: boolean;
  mensaje: string;
}> {
  const codigoNormalizado = normalizarCodigo(codigo);

  if (!codigoNormalizado) {
    return {
      codigo: "",
      valido: false,
      mensaje: "El código es obligatorio.",
    };
  }

  if (codigoNormalizado.length > max) {
    return {
      codigo: codigoNormalizado,
      valido: false,
      mensaje: `El código no puede superar ${max} caracteres.`,
    };
  }

  if (!/^[A-Z0-9]+$/.test(codigoNormalizado)) {
    return {
      codigo: codigoNormalizado,
      valido: false,
      mensaje: "El código contiene caracteres no permitidos.",
    };
  }

  const existe = await existeCodigo(codigoNormalizado);

  if (existe) {
    return {
      codigo: codigoNormalizado,
      valido: false,
      mensaje: "Este código ya está registrado.",
    };
  }

  return {
    codigo: codigoNormalizado,
    valido: true,
    mensaje: "Código disponible.",
  };
}
