/**
 * Módulo: Seguridad / Común
 * Archivo: constantes.ts
 *
 * Única fuente de verdad para nombres de cookies, rutas internas,
 * códigos de módulos y códigos de permisos.
 *
 * Los códigos siguen el estilo del catálogo del backend
 * (`modulo.codigo` y `permiso.codigo`, en mayúsculas y guion bajo).
 * Si el catálogo sembrado en base de datos usa otros nombres, basta con
 * ajustar este archivo y el script `docs/seguridad/seed-fase1.sql`.
 */

/** Nombre base de la cookie que guarda el JWT del backend. */
export const COOKIE_TOKEN =
  process.env.AUTH_COOKIE_NAME ?? "recaudacion_session";

/** Cookie firmada con el contexto de autorización del usuario. */
export const COOKIE_CONTEXTO = `${COOKIE_TOKEN}_contexto`;

/** Rutas internas del frontend. */
export const RUTAS = {
  inicio: "/",
  login: "/login",
  seguridad: "/seguridad",
  denegado: "/denegado",
  usuarios: "/seguridad/usuarios",
  roles: "/seguridad/roles",
  modulos: "/seguridad/modulos",
  permisos: "/seguridad/permisos",
  sesiones: "/seguridad/sesiones",
  catalogo: "/catalogos",
  catalogoBancos: "/catalogos/bancos",
  catalogoSucursales: "/catalogos/sucursales",
  catalogoCuentas: "/catalogos/cuentas-bancarias",
  catalogoCalendario: "/catalogos/calendario",
  catalogoPersonasNaturales: "/catalogos/personas-naturales",
  catalogoPersonasJuridicas: "/catalogos/personas-juridicas",
  catalogoRequisitos: "/catalogos/requisitos",
  catalogoUfv: "/catalogos/ufv",
  catalogoMunicipios: "/catalogos/municipios",

  unidadesOrganizacionales: "/seguridad/unidades-organizacionales",
  tramites: "/tramites",
  tramitesVut: "/tramite-aranceles",
  tramiteVutAtencion: "/tramite-aranceles/atencion",
  tramiteVutIngresos: "/tramite-aranceles/ingresos",
  tramiteVutExpedientes: "/tramite-aranceles/expedientes",
  tramiteTipos: "/tramites/tipos",
  tributaria: "/tributaria",
  tributariaInmueble: "/tributaria/inmueble",
  tributariaMueble: "/tributaria/mueble",
  tributariaTipoTramite: "/tributaria/tipo-tramite",
  tributariaSubtipoTramite: "/tributaria/subtipo-tramite",
  tributariaRequisitos: "/tributaria/requisito-tributario",
  tributariaAlicuota: "/tributaria/alicuota",
  tributariaReportes: "/tributaria/reportes",
  tramiteVutReportes: "/tramite-aranceles/reportes",
  // Aranceles
  arancel: "/arancel",
  arancelTipos: "/arancel/tipos",
  arancelTarifas: "/arancel/tarifas",
  arancelGeneral: "/arancel/general",
  arancelDetalles: "/arancel/detalle",
  arancelRequisitos: "/arancel/requisitos",
  unidadesEjecutoras: "/arancel/unidades-ejecutoras",
  arancelCalculo: "/arancel/arancel-calculo",
  arancelCalculoDetalle: "/arancel/arancel-calculo-detalle",
} as const;

/** Códigos de los módulos funcionales de la fase 1. */
export const MODULOS = {
  usuarios: "USUARIOS",
  roles: "ROLES",
  modulos: "MODULOS",
  permisos: "PERMISOS",
  sesiones: "SESIONES",
  catalogos: "CATALOGOS",
  aranceles: "ARANCELES",
  arancelTipos: "ARANCEL_TIPOS",
  arancelTarifa: "ARANCEL_TARIFA",
  arancelGeneral: "ARANCEL_GENERAL",
  arancelDetalle: "ARANCEL_DETALLE",
  arancelRequisitos: "ARANCEL_REQUISITOS",
  arancelCalculo: "ARANCEL_CALCULO",
  unidadesEjecutoras: "UNIDADES_EJECUTORAS",
  unidadesOrganizacionales: "UNIDADES_ORGANIZACIONALES",
  tramites: "TRAMITES",
  tramitesVut: "TRAMITES_ARANCELES",
  tramitesVutCodigos: ["TRAMITES_ARANCELES", "TRAMITESVUT"],
} as const;

/**
 * Códigos de permisos usados por las pantallas y acciones de la fase 1.
 *
 * El backend no impone estos códigos: son datos del catálogo `seguridad.permiso`.
 * La constante evita cadenas mágicas repartidas por el código.
 */
export const PERMISOS = {
  usuarioVer: "USUARIO_VER",
  usuarioCrear: "USUARIO_CREAR",
  usuarioEditar: "USUARIO_EDITAR",
  usuarioEstado: "USUARIO_ESTADO",
  usuarioAsignarRol: "USUARIO_ASIGNAR_ROL",
  rolVer: "ROL_VER",
  rolCrear: "ROL_CREAR",
  rolEditar: "ROL_EDITAR",
  rolEstado: "ROL_ESTADO",
  rolAsignarPermiso: "ROL_ASIGNAR_PERMISO",
  moduloVer: "MODULO_VER",
  moduloCrear: "MODULO_CREAR",
  moduloEditar: "MODULO_EDITAR",
  moduloEstado: "MODULO_ESTADO",
  permisoVer: "PERMISO_VER",
  permisoCrear: "PERMISO_CREAR",
  permisoEditar: "PERMISO_EDITAR",
  permisoEstado: "PERMISO_ESTADO",
  sesionVer: "SESION_VER",
  sesionCerrar: "SESION_CERRAR",
  unidadOrganizacionalVer: "UNIDAD_ORGANIZACIONAL_VER",
  unidadOrganizacionalCrear: "UNIDAD_ORGANIZACIONAL_CREAR",
  unidadOrganizacionalEditar: "UNIDAD_ORGANIZACIONAL_EDITAR",
  unidadOrganizacionalEstado: "UNIDAD_ORGANIZACIONAL_ESTADO",
  unidadOrganizacionalEliminar: "UNIDAD_ORGANIZACIONAL_ELIMINAR",

  // Catálogos maestros (fase 2). `VER` consulta; `GESTIONAR` crea, edita y
  // cambia estado. El seed de la fase 2 registra estos códigos.
  bancoVer: "BANCO_VER",
  bancoCrear: "BANCO_CREAR",
  bancoEditar: "BANCO_EDITAR",
  bancoEliminar: "BANCO_ELIMINAR",
  bancoActivar: "BANCO_ACTIVAR",

  sucursalVer: "SUCURSAL_VER",
  sucursalCrear: "SUCURSAL_CREAR",
  sucursalEditar: "SUCURSAL_EDITAR",
  sucursalEliminar: "SUCURSAL_ELIMINAR",
  sucursalActivar: "SUCURSAL_ACTIVAR",
  sucursalUsuariosVer: "SUCURSAL_USUARIOS_VER",

  cuentaBancariaVer: "CUENTA_BANCARIA_VER",
  cuentaBancariaCrear: "CUENTA_BANCARIA_CREAR",
  cuentaBancariaEliminar: "CUENTA_BANCARIA_ELIMINAR",
  cuentaBancariaEditar: "CUENTA_BANCARIA_EDITAR",
  cuentaBancariaActivar: "CUENTA_BANCARIA_ACTIVAR",

  cuentaBancariaGestionar: "CUENTA_BANCARIA_GESTIONAR",
  calendarioVer: "CALENDARIO_VER",
  calendarioGestionar: "CALENDARIO_GESTIONAR",
  personaNaturalVer: "PERSONA_NATURAL_VER",
  personaNaturalGestionar: "PERSONA_NATURAL_GESTIONAR",
  personaJuridicaVer: "PERSONA_JURIDICA_VER",
  personaJuridicaGestionar: "PERSONA_JURIDICA_GESTIONAR",
  requisitoVer: "REQUISITO_VER",
  requisitoGestionar: "REQUISITO_GESTIONAR",
  ufvVer: "UFV_VER",
  ufvGestionar: "UFV_GESTIONAR",
  municipioVer: "MUNICIPIO_VER",
  municipioGestionar: "MUNICIPIO_GESTIONAR",

  // Tipos de arancel
  arancelTipoVer: "ARANCEL_TIPO_VER",
  arancelTipoCrear: "ARANCEL_TIPO_CREAR",
  arancelTipoEditar: "ARANCEL_TIPO_EDITAR",
  arancelTipoEliminar: "ARANCEL_TIPO_ELIMINAR",
  arancelTipoGestionar: "ARANCEL_TIPO_GESTIONAR",

  // Tarifas de arancel
  arancelTarifaVer: "ARANCEL_TARIFA_VER",
  arancelTarifaCrear: "ARANCEL_TARIFA_CREAR",
  arancelTarifaEditar: "ARANCEL_TARIFA_EDITAR",
  arancelTarifaEliminar: "ARANCEL_TARIFA_ELIMINAR",
  arancelTarifaGestionar: "ARANCEL_TARIFA_GESTIONAR",

  // Arancel general
  arancelGeneralVer: "ARANCEL_GENERAL_VER",
  arancelGeneralCrear: "ARANCEL_GENERAL_CREAR",
  arancelGeneralEditar: "ARANCEL_GENERAL_EDITAR",
  arancelGeneralEliminar: "ARANCEL_GENERAL_ELIMINAR",
  arancelGeneralGestionar: "ARANCEL_GENERAL_GESTIONAR",

  // Detalles de arancel
  arancelDetalleVer: "ARANCEL_DETALLE_VER",
  arancelDetalleCrear: "ARANCEL_DETALLE_CREAR",
  arancelDetalleEditar: "ARANCEL_DETALLE_EDITAR",
  arancelDetalleEliminar: "ARANCEL_DETALLE_ELIMINAR",
  arancelDetalleGestionar: "ARANCEL_DETALLE_GESTIONAR",

  // Requisitos de arancel
  arancelRequisitoVer: "ARANCEL_REQUISITO_VER",
  arancelRequisitoCrear: "ARANCEL_REQUISITO_CREAR",
  arancelRequisitoEditar: "ARANCEL_REQUISITO_EDITAR",
  arancelRequisitoEliminar: "ARANCEL_REQUISITO_ELIMINAR",
  arancelRequisitoGestionar: "ARANCEL_REQUISITO_GESTIONAR",

  // Unidades ejecutoras
  unidadEjecutoraVer: "UNIDAD_EJECUTORA_VER",
  unidadEjecutoraCrear: "UNIDAD_EJECUTORA_CREAR",
  unidadEjecutoraEditar: "UNIDAD_EJECUTORA_EDITAR",
  unidadEjecutoraEliminar: "UNIDAD_EJECUTORA_ELIMINAR",
  unidadEjecutoraGestionar: "UNIDAD_EJECUTORA_GESTIONAR",

  // Arancel Calculo
  arancelCalculoVer: "ARANCEL_CALCULO_VER",
  arancelCalculoGestionar: "ARANCEL_CALCULO_GESTIONAR",

  // Arancel Calculo Detalle
  arancelCalculoDetalleVer: "ARANCEL_CALCULO_DETALLE_VER",
  arancelCalculoDetalleGestionar: "ARANCEL_CACULO_DETALLE_GESTIONAR",

  //Inmuebles
  inmuebleVer: "INMUEBLE_VER",
  inmuebleCrear: "INMUEBLE_CREAR",
  inmuebleEditar: "INMUEBLE_EDITAR",
  inmuebleEstado: "INMUEBLE_ESTADO",
  //Mueble
  muebleVer: "MUEBLE_VER",
  muebleCrear: "MUEBLE_CREAR",
  muebleEditar: "MUEBLE_EDITAR",
  muebleEstado: "MUEBLE_ESTADO",

  // tipo tramite tributario
  tipoTramiteTributarioVer: "TIPO_TRAMITE_TRIBUTARIO_VER",
  tipoTramiteTributarioCrear: "TIPO_TRAMITE_TRIBUTARIO_CREAR",
  tipoTramiteTributarioEditar: "TIPO_TRAMITE_TRIBUTARIO_EDITAR",
  tipoTramiteTributarioEstado: "TIPO_TRAMITE_TRIBUTARIO_ESTADO",

  // Tributaria
  tributariaCrear: "TRIBUTARIA_CREAR",
  TributariaTipoTramiteVer: "TRIBUTARIA_TIPO_TRAMITE_VER",
  TributariaPersonaJuridicaVer: "TRIBUTARIA_PERSONA_JURIDICA_VER",
  TributariaPersonaJuridicaCrear: "TRIBUTARIA_PERSONA_JURIDICA_CREAR",
  TributariaPersonaNaturalCrear: "TRIBUTARIA_PERSONA_NATURAL_CREAR",
  TributariaPersonaNaturalVer: "TRIBUTARIA_PERSONA_NATURAL_VER",

  tributariaEditar: "TRIBUTARIA_EDITAR",
  TributariaTransmisionVer: "TRIBUTARIA_TRANSMISION_VER",
  TributariaRequisitoVer: "TRIBUTARIA_REQUISITO_VER",
  TributariaPagoVer: "TRIBUTARIA_PAGO_VER",

  TributariaRequisitoCrear: "TRIBUTARIA_REQUISITO_CREAR",
  tributariaVer: "TRIBUTARIA_VER",

  tributariaInmuebleVer: "TRIBUTARIA_INMUEBLE_VER",
  tributariaInmuebleCrear: "TRIBUTARIA_INMUEBLE_CREAR",
  tributariaInmuebleEditar: "TRIBUTARIA_INMUEBLE_EDITAR",

  tributariaMuebleVer: "TRIBUTARIA_MUEBLE_VER",
  tributariaMuebleCrear: "TRIBUTARIA_MUEBLE_CREAR",
  tributariaMuebleEditar: "TRIBUTARIA_MUEBLE_EDITAR",

  TributariaCuentaBancariaVer: "TRIBUTARIA_CUENTA_BANCARIA_VER",
  tributariaPagoCrear: "TRIBUTARIA_PAGO_CREAR",
  // Subtipos
  subtipoTramiteVer: "SUBTIPO_TRAMITE_TRIBUTARIO_VER",

  // ALICUOTA
  alicuotaVer: "ALICUOTA_VER",

  // requisitoTributarioVer
  requisitoTributarioVer: "REQUISITO_TRIBUTARIO_VER",

  // calculadora
  calculadoraVer: "CALCULADORA_VER",

  // Transmision
  transmisionVer: "TRANSMISION_VER",

  tramiteVer: "TRAMITE_VER",
  tramiteCrear: "TRAMITE_CREAR",
  tramiteEditar: "TRAMITE_EDITAR",
  tipoTramiteVer: "TIPO_TRAMITE_VER",
  tipoTramiteCrear: "TIPO_TRAMITE_CREAR",
  tipoTramiteEditar: "TIPO_TRAMITE_EDITAR",
  tipoTramiteEstado: "TIPO_TRAMITE_ESTADO",

  // TRAMITE DE ARANCELES
  tramiteArancelUsuarioVer: "TRAMITE_ARANCEL_USUARIO_VER",
  tramiteArancelTipoTramiteVer: "TRAMITE_ARANCEL_TIPO_TRAMITE_VER",
  tramiteArancelArancelGeneralVer: "TRAMITE_ARANCEL_ARANCEL_GENERAL_VER",
  tramiteArancelTramiteCrear: "TRAMITE_ARANCEL_TRAMITE_CREAR",
  tramiteArancelTramiteVer: "TRAMITE_ARANCEL_TRAMITE_VER",
  tramiteArancelTramiteEditar: "TRAMITE_ARANCEL_TRAMITE_EDITAR",
  tramiteArancelArancelDetalleVer: "TRAMITE_ARANCEL_ARANCEL_DETALLE_VER",
  tramiteArancelArancelCalculoVer: "TRAMITE_ARANCEL_ARANCEL_CALCULO_VER",
  tramiteArancelPagoVer: "TRAMITE_ARANCEL_PAGO_VER",
  tramiteArancelCuentaBancariaVer: "TRAMITE_ARANCEL_CUENTA_BANCARIA_VER",
  tramiteArancelPagoCrear: "TRAMITE_ARANCEL_PAGO_CREAR",
  tramiteArancelPersonaJuridicaVer: "TRAMITE_ARANCEL_PERSONA_JURIDICA_VER",
  tramiteArancelPersonaJuridicaCrear: "TRAMITE_ARANCEL_PERSONA_JURIDICA_CREAR",
  tramiteArancelPersonaNaturalVer: "TRAMITE_ARANCEL_PERSONA_NATURAL_VER",
  tramiteArancelPersonaNaturalCrear: "TRAMITE_ARANCEL_PERSONA_NATURAL_CREAR",
  pagoVer: "PAGO_VER",
  pagoGestionar: "PAGO_GESTIONAR",
} as const;

/**
 * Roles que, por configuración, reciben acceso total (`permisos: ["*"]`).
 *
 * Es una válvula de arranque para que el primer administrador pueda
 * sembrar el catálogo. En producción puede restringirse con la variable
 * `SECURITY_SUPER_ROLE_CODES` (lista separada por comas).
 */
export function codigosRolSuperusuario(): string[] {
  const configurados = process.env.SECURITY_SUPER_ROLE_CODES;
  const base = configurados?.trim()
    ? configurados
    : "ADMIN,ADMINISTRADOR,SUPER_ADMIN";
  return base
    .split(",")
    .map((codigo) => codigo.trim().toUpperCase())
    .filter(Boolean);
}

/** Mensajes genéricos para no filtrar detalles internos del backend. */
export const MENSAJES = {
  credenciales: "Usuario o contraseña incorrectos.",
  sinAcceso: "Tu usuario no tiene acceso al sistema de recaudaciones.",
  servicio:
    "No se pudo conectar con el servicio de seguridad. Intenta nuevamente.",
  sesionExpirada: "Tu sesión expiró. Vuelve a iniciar sesión.",
  sinPermiso: "No tienes permisos para realizar esta operación.",
  inesperado: "Ocurrió un error inesperado. Intenta nuevamente.",
} as const;
export const MODULOS_MENU: readonly string[] = [
  MODULOS.catalogos, // CATALOGOS
  MODULOS.aranceles, // ARANCELES
  MODULOS.tramites, // TRAMITES
  MODULOS.tramitesVut, // TRAMITES_ARANCELES
  "TRAMITESVUT", // alias del backend si existe
  "TRIBUTARIA",
  "RECAUDACIONES",
  "TESORERIA",
];

/** Indica si un código de módulo debe mostrarse en menú e inicio. */
export function esModuloDeMenu(codigo: string): boolean {
  const normalizado = codigo.trim().toUpperCase();
  return MODULOS_MENU.some((c) => c.toUpperCase() === normalizado);
}
