"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Divider,
  FormControlLabel,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import { useToast } from "@/common/components/ToastProvider";
import { DateField } from "@/common/components/DateField";
import { UbicacionInmueblePicker } from "../UbicacionInmueblePicker";
import { useToastError } from "../../hooks/useToastError";
import { validarFormulario } from "@/features/shared/schemas/zod";
import type {
  Municipio as MunicipioCatalogo,
  ProvinciaMunicipioOpcion,
} from "@/features/catalogos/municipios/tipos";
import {
  buscarInmueblePorNumeroActionTR,
  crearInmuebleActionTR,
  actualizarInmuebleActionTR,
  buscarMueblePorNumeroActionTR,
  crearMuebleActionTR,
  actualizarMuebleActionTR,
  guardarDatosBienTransmisionActionTR,
  obtenerTransmisionActionTR,
  listarMunicipiosInmuebleActionTR,
  listarProvinciasInmuebleActionTR,
  obtenerSiguienteCodigoMuebleOtrosActionTR,
} from "../../acciones-tributaria";

import {
  inmuebleSchema,
  nuevoInmuebleSchema,
} from "@/features/tributaria/inmueble/schemas/inmueble.schema";
import { muebleSchema } from "@/features/tributaria/mueble/schemas/mueble.schema";
import type { Inmueble } from "@/features/tributaria/inmueble/tipos";
import type { Mueble } from "@/features/tributaria/mueble/tipos";

import type { Transmision } from "@/features/tributaria/transmision/tipos";

type ClaseBien = "INMUEBLE" | "MUEBLE";
type Valores = Record<string, string | boolean>;

const VERDE_BG = "rgba(46, 125, 50, 0.08)";
const VERDE_BORDE = "success.main";

const UNIDADES_MEDIDA = ["METROS", "HECTAREAS", "YARDAS"] as const;
type UnidadMedida = (typeof UNIDADES_MEDIDA)[number];

const TIPOS_INMUEBLE = ["TERRENO", "CASA", "DEPARTAMENTO", "OTROS"] as const;

const AMBITOS_INMUEBLE = ["URBANO", "RURAL"] as const;

function normalizarUnidadMedida(
  valor: string | null | undefined,
): UnidadMedida {
  if (valor && (UNIDADES_MEDIDA as readonly string[]).includes(valor)) {
    return valor as UnidadMedida;
  }
  return "METROS";
}

function fechaHoyLocal(): string {
  const hoy = new Date();
  return `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
}

function valoresInmueble(transmision: Transmision): Valores {
  const inmueble = transmision.inmueble_datos;
  return {
    numero_inmueble: inmueble?.numero_inmueble ?? "",
    provincia_id: inmueble?.provincia_id ?? "",
    municipio_id: inmueble?.municipio_id ?? "",
    latitud: inmueble?.latitud ?? "",
    longitud: inmueble?.longitud ?? "",
    codigo_catastral: inmueble?.codigo_catastral ?? "",
    folio_real: inmueble?.folio_real ?? "",
    direccion: inmueble?.direccion ?? "",
    superficie_transferida: inmueble?.superficie_transferida ?? "",
    localidad: inmueble?.localidad ?? "",
    zona: inmueble?.zona ?? "",
    superficie_total: inmueble?.superficie_total ?? "",
    tipo_inmueble: inmueble?.tipo_inmueble ?? "",
    ambito: inmueble?.ambito ?? "",
    valor_catastral: inmueble?.valor_catastral ?? "",
    unidad_medida: normalizarUnidadMedida(inmueble?.unidad_medida),
    gestion_catastro: String(
      inmueble?.gestion_catastro ?? new Date().getFullYear(),
    ),
  };
}

function valoresMueble(transmision: Transmision): Valores {
  const mueble = transmision.mueble_datos;
  return {
    numero_mueble: mueble?.numero_mueble ?? "",
    tipo_bien: mueble?.tipo_bien ?? "VEHICULO",
    descripcion: mueble?.descripcion ?? "",
    matricula: mueble?.matricula ?? "",
    marca: mueble?.marca ?? "",
    modelo: mueble?.modelo ?? "",
    anio: mueble?.anio == null ? "" : String(mueble.anio),
    placa: mueble?.placa ?? "",
    valor: mueble?.valor ?? "",
    detalle: mueble?.detalle ? JSON.stringify(mueble.detalle) : "",
    eslora: mueble?.eslora ?? "",
    material_construccion: mueble?.material_construccion ?? "",
    potencia_motor: mueble?.potencia_motor ?? "",
    cilindrada: mueble?.cilindrada ?? "",
    procedencia: mueble?.procedencia ?? "",
    tipo_casco: mueble?.tipo_casco ?? "",
    tipo_vehiculo: mueble?.tipo_vehiculo ?? "",
  };
}

const INMUEBLE_CAMPOS = [
  {
    name: "numero_inmueble",
    label: "Número de inmueble",
    required: true,
    max: 50,
  },
  {
    name: "provincia_id",
    label: "Provincia",
    required: true,
    select: true,
  },
  {
    name: "municipio_id",
    label: "Municipio",
    required: true,
    select: true,
  },
  {
    name: "direccion",
    label: "Dirección del inmueble",
    required: true,
    full: true,
    max: 250,
  },
  { name: "codigo_catastral", label: "Código catastral", max: 50 },
  { name: "folio_real", label: "Folio real", max: 80 },
  { name: "localidad", label: "Localidad", max: 150 },
  { name: "zona", label: "Zona", max: 120 },
  {
    name: "superficie_total",
    label: "Superficie total (m²)",
    required: true,
    type: "number",
  },
  {
    name: "tipo_inmueble",
    label: "Tipo de inmueble",
    select: true,
  },
  {
    name: "ambito",
    label: "Ámbito",
    select: true,
  },
  { name: "valor_catastral", label: "Valor catastral (Bs.)", type: "number" },
  {
    name: "unidad_medida",
    label: "Unidad de medida",
    required: true,
    select: true,
  },
  {
    name: "gestion_catastro",
    label: "Gestión de catastro",
    required: true,
    type: "number",
  },
] as const;

const TIPOS_BIEN = ["MOTONAVE", "AERONAVE", "VEHICULO", "OTROS"] as const;
type TipoBien = (typeof TIPOS_BIEN)[number];

const TIPOS_CASCO = [
  "MADERA",
  "FIBRA_DE_VIDRIO",
  "ALUMINIO",
  "ACERO",
  "HORMIGON",
  "OTRO",
] as const;

const TIPOS_VEHICULO = [
  "AUTOMOVIL",
  "CAMIONETA",
  "MOTOCICLETA",
  "CAMION",
  "BUS",
  "MAQUINARIA_PESADA",
  "OTRO",
] as const;

const MUEBLE_CAMPOS_COMUNES = [
  { name: "numero_mueble", label: "Número de mueble", required: true, max: 50 },
  { name: "tipo_bien", label: "Tipo de bien", required: true, select: true },
  {
    name: "descripcion",
    label: "Descripción del bien",
    required: true,
    full: true,
    max: 250,
  },
] as const;

const MUEBLE_CAMPOS_POR_TIPO: Record<
  TipoBien,
  ReadonlyArray<{
    name: string;
    label: string;
    required?: boolean;
    select?: boolean;
    max?: number;
    type?: string;
  }>
> = {
  MOTONAVE: [
    {
      name: "tipo_casco",
      label: "Tipo de casco",
      required: true,
      select: true,
    },
    { name: "eslora", label: "Eslora", type: "number" },
    {
      name: "material_construccion",
      label: "Material de construcción",
      max: 120,
    },
    { name: "potencia_motor", label: "Potencia del motor", type: "number" },
    { name: "matricula", label: "Matrícula", max: 50 },
    { name: "procedencia", label: "Procedencia", max: 120 },
    { name: "placa", label: "Número de placa", max: 20 },
  ],
  AERONAVE: [
    { name: "marca", label: "Marca", max: 80 },
    { name: "modelo", label: "Modelo", max: 80 },
    { name: "matricula", label: "Matrícula", max: 50 },
    { name: "procedencia", label: "Procedencia", max: 120 },
    { name: "placa", label: "Número de placa", max: 20 },
  ],
  VEHICULO: [
    {
      name: "tipo_vehiculo",
      label: "Tipo de vehículo",
      required: true,
      select: true,
    },
    { name: "marca", label: "Marca", max: 80 },
    { name: "modelo", label: "Modelo", max: 80 },
    { name: "cilindrada", label: "Cilindrada", type: "number" },
    { name: "procedencia", label: "Procedencia", max: 120 },
    { name: "placa", label: "Número de placa", max: 20 },
  ],
  OTROS: [],
};

function EncabezadoSeccion({
  numero,
  titulo,
  detalle,
  completado,
}: {
  numero: string;
  titulo: string;
  detalle: string;
  completado?: boolean;
}) {
  return (
    <Stack direction="row" spacing={1.25} sx={{ alignItems: "center", mb: 2 }}>
      <Box
        sx={{
          width: 30,
          height: 30,
          borderRadius: "50%",
          display: "grid",
          placeItems: "center",
          bgcolor: completado ? "success.main" : "primary.main",
          color: "common.white",
          fontSize: 13,
          fontWeight: 800,
          flexShrink: 0,
        }}
      >
        {completado ? (
          <CheckCircleOutlineOutlinedIcon sx={{ fontSize: 16 }} />
        ) : (
          numero
        )}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontWeight: 750, lineHeight: 1.25, fontSize: 15 }}>
          {titulo}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {detalle}
        </Typography>
      </Box>
    </Stack>
  );
}

export function BienTransmisionStep({
  transmisionId,
  onGuardadoChange,
}: {
  transmisionId: string;
  onGuardadoChange: (guardado: boolean) => void;
}) {
  const toast = useToast();
  const [claseBien, setClaseBien] = useState<ClaseBien>("INMUEBLE");
  const [inmuebleId, setInmuebleId] = useState<string | null>(null);
  const [muebleId, setMuebleId] = useState<string | null>(null);
  const [numeroBusqueda, setNumeroBusqueda] = useState("");
  const [buscandoBien, setBuscandoBien] = useState(false);
  const [busquedaRealizada, setBusquedaRealizada] = useState(false);
  const [bienEncontrado, setBienEncontrado] = useState<
    Inmueble | Mueble | null
  >(null);
  const [valoresPorClase, setValoresPorClase] = useState<
    Record<ClaseBien, Valores>
  >({
    INMUEBLE: valoresInmueble({} as Transmision),
    MUEBLE: valoresMueble({} as Transmision),
  });
  const [fechaHecho, setFechaHecho] = useState(fechaHoyLocal);
  const [fechaLiquidacion, setFechaLiquidacion] = useState(fechaHoyLocal);
  const [baseDocumental, setBaseDocumental] = useState("");
  const [baseDeclarada, setBaseDeclarada] = useState("");
  const [superficieTransmitida, setSuperficieTransmitida] = useState("");
  const [observaciones, setObservaciones] = useState("");
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [provincias, setProvincias] = useState<ProvinciaMunicipioOpcion[]>([]);
  const [municipios, setMunicipios] = useState<MunicipioCatalogo[]>([]);
  const [cargandoProvincias, setCargandoProvincias] = useState(false);
  const [cargandoMunicipios, setCargandoMunicipios] = useState(false);
  const [modoOtros, setModoOtros] = useState(false);
  const [generandoCodigoOtros, setGenerandoCodigoOtros] = useState(false);
  useToastError(error);

  useEffect(() => {
    let vigente = true;
    setCargandoProvincias(true);
    void listarProvinciasInmuebleActionTR()
      .then((opciones) => {
        if (!vigente) return;
        setProvincias(opciones);
        setCargandoProvincias(false);
      })
      .catch(() => {
        if (!vigente) return;
        setCargandoProvincias(false);
        setError(
          "No se pudieron cargar las provincias para registrar el inmueble.",
        );
      });
    return () => {
      vigente = false;
    };
  }, []);

  useEffect(() => {
    let vigente = true;
    void obtenerTransmisionActionTR(transmisionId)
      .then(async (resultado) => {
        if (!vigente) return;
        if (!resultado.ok) {
          setError(resultado.mensaje);
          setCargando(false);
          return;
        }
        const transmision = resultado.transmision;
        const tieneInmueble = Boolean(transmision.inmueble_id);
        setClaseBien(
          tieneInmueble || !transmision.mueble_id ? "INMUEBLE" : "MUEBLE",
        );
        setInmuebleId(transmision.inmueble_id);
        setMuebleId(transmision.mueble_id);
        setValoresPorClase({
          INMUEBLE: valoresInmueble(transmision),
          MUEBLE: valoresMueble(transmision),
        });
        if (transmision.inmueble_datos?.provincia_id) {
          const opcionesMunicipio = await listarMunicipiosInmuebleActionTR(
            transmision.inmueble_datos.provincia_id,
          );
          if (vigente) setMunicipios(opcionesMunicipio);
        }
        setFechaHecho(
          transmision.fecha_hecho_generador?.slice(0, 10) ?? fechaHoyLocal(),
        );
        setFechaLiquidacion(
          transmision.fecha_liquidacion?.slice(0, 10) ?? fechaHoyLocal(),
        );
        setBaseDocumental(transmision.base_imponible_doc ?? "");
        setBaseDeclarada(transmision.base_imponible_dec ?? "");
        setSuperficieTransmitida(transmision.superficie_trans ?? "");
        setObservaciones(transmision.observaciones ?? "");
        const yaRegistrado = Boolean(
          (tieneInmueble || transmision.mueble_id) &&
          transmision.fecha_hecho_generador &&
          transmision.base_imponible_doc,
        );
        onGuardadoChange(yaRegistrado);
        setCargando(false);
      })
      .catch(() => {
        if (!vigente) return;
        setError("No se pudieron cargar los datos del bien y la transmisión.");
        setCargando(false);
      });
    return () => {
      vigente = false;
    };
  }, [onGuardadoChange, transmisionId]);

  const valores = valoresPorClase[claseBien];
  const bienIdActual = claseBien === "INMUEBLE" ? inmuebleId : muebleId;

  async function cambiarValor(nombre: string, valor: string) {
    if (
      claseBien === "MUEBLE" &&
      nombre === "tipo_bien" &&
      valor === "OTROS" &&
      !muebleId
    ) {
      setGenerandoCodigoOtros(true);
      setError("");
      const resultado = await obtenerSiguienteCodigoMuebleOtrosActionTR();
      setGenerandoCodigoOtros(false);
      if (!resultado.ok) {
        setError(resultado.mensaje);
        return;
      }
      setModoOtros(true);
      setNumeroBusqueda(resultado.codigo);
      setValoresPorClase((actuales) => ({
        ...actuales,
        MUEBLE: {
          ...actuales.MUEBLE,
          tipo_bien: "OTROS",
          numero_mueble: resultado.codigo,
        },
      }));
      setErrores((actuales) => {
        const siguientes = { ...actuales };
        delete siguientes.tipo_bien;
        delete siguientes.numero_mueble;
        return siguientes;
      });
      onGuardadoChange(false);
      return;
    }

    if (
      claseBien === "MUEBLE" &&
      nombre === "tipo_bien" &&
      valor !== "OTROS" &&
      modoOtros
    ) {
      setModoOtros(false);
      setNumeroBusqueda("");
      setValoresPorClase((actuales) => ({
        ...actuales,
        MUEBLE: {
          ...actuales.MUEBLE,
          tipo_bien: valor,
          numero_mueble: "",
        },
      }));
      setErrores((actuales) => {
        const siguientes = { ...actuales };
        delete siguientes.tipo_bien;
        delete siguientes.numero_mueble;
        return siguientes;
      });
      onGuardadoChange(false);
      return;
    }

    setValoresPorClase((actuales) => ({
      ...actuales,
      [claseBien]: { ...actuales[claseBien], [nombre]: valor },
    }));
    setErrores((actuales) => {
      if (!actuales[nombre]) return actuales;
      const siguientes = { ...actuales };
      delete siguientes[nombre];
      return siguientes;
    });
    onGuardadoChange(false);
  }

  async function seleccionarProvinciaInmueble(provinciaId: string) {
    setError("");
    cambiarValor("provincia_id", provinciaId);
    cambiarValor("municipio_id", "");
    cambiarValor("latitud", "");
    cambiarValor("longitud", "");
    setMunicipios([]);
    if (!provinciaId) return;
    setCargandoMunicipios(true);
    try {
      const opciones = await listarMunicipiosInmuebleActionTR(provinciaId);
      setMunicipios(opciones);
    } catch {
      setMunicipios([]);
      setError(
        "No se pudieron cargar los municipios de la provincia seleccionada.",
      );
    } finally {
      setCargandoMunicipios(false);
    }
  }

  function seleccionarMunicipioInmueble(municipioId: string) {
    cambiarValor("municipio_id", municipioId);
    const municipio = municipios.find((opcion) => opcion.id === municipioId);
    if (!municipio?.coordenadas) return;
    setValoresPorClase((actuales) => ({
      ...actuales,
      INMUEBLE: {
        ...actuales.INMUEBLE,
        latitud: String(municipio.coordenadas?.lat ?? ""),
        longitud: String(municipio.coordenadas?.lng ?? ""),
      },
    }));
    onGuardadoChange(false);
  }

  async function activarModoOtros(activar: boolean) {
    if (!activar) {
      setModoOtros(false);
      setValoresPorClase((actuales) => ({
        ...actuales,
        MUEBLE: {
          ...valoresMueble({} as Transmision),
          tipo_bien: "OTROS",
        },
      }));
      setNumeroBusqueda("");
      setBusquedaRealizada(true);
      setBienEncontrado(null);
      setErrores({});
      setError("");
      onGuardadoChange(false);
      return;
    }

    setGenerandoCodigoOtros(true);
    setError("");
    const resultado = await obtenerSiguienteCodigoMuebleOtrosActionTR();
    setGenerandoCodigoOtros(false);
    if (!resultado.ok) {
      setError(resultado.mensaje);
      return;
    }
    setModoOtros(true);
    setClaseBien("MUEBLE");
    setMuebleId(null);
    setNumeroBusqueda(resultado.codigo);
    setValoresPorClase((actuales) => ({
      ...actuales,
      MUEBLE: {
        ...valoresMueble({} as Transmision),
        numero_mueble: resultado.codigo,
        tipo_bien: "OTROS",
      },
    }));
    setBusquedaRealizada(true);
    setBienEncontrado(null);
    setErrores({});
    onGuardadoChange(false);
  }

  function cambiarClaseBien(valor: ClaseBien) {
    setClaseBien(valor);
    const valoresActuales = valoresPorClase[valor];
    setNumeroBusqueda(
      String(
        valoresActuales[
          valor === "INMUEBLE" ? "numero_inmueble" : "numero_mueble"
        ] ?? "",
      ),
    );
    setModoOtros(false);
    setBusquedaRealizada(false);
    setBienEncontrado(null);
    setErrores({});
    setError("");
    onGuardadoChange(false);
  }

  function reiniciarBusqueda() {
    setNumeroBusqueda("");
    setBusquedaRealizada(false);
    setBienEncontrado(null);
    if (claseBien === "INMUEBLE") {
      setInmuebleId(null);
      setValoresPorClase((actuales) => ({
        ...actuales,
        INMUEBLE: valoresInmueble({} as Transmision),
      }));
    } else {
      setMuebleId(null);
      setModoOtros(false);
      setValoresPorClase((actuales) => ({
        ...actuales,
        MUEBLE: valoresMueble({} as Transmision),
      }));
    }
    onGuardadoChange(false);
  }

  function cambiarNumeroBusqueda(numero: string) {
    if (busquedaRealizada && numero !== numeroBusqueda) {
      setValoresPorClase((actuales) => ({
        ...actuales,
        [claseBien]:
          claseBien === "INMUEBLE"
            ? valoresInmueble({} as Transmision)
            : valoresMueble({} as Transmision),
      }));
    }
    setNumeroBusqueda(numero);
    setBusquedaRealizada(false);
    setBienEncontrado(null);
    setErrores({});
  }

  async function buscarBien() {
    const numero = numeroBusqueda.trim();
    if (!numero) {
      setErrores({
        numero: `Ingrese el número de ${claseBien === "INMUEBLE" ? "inmueble" : "mueble"}.`,
      });
      return;
    }
    setBuscandoBien(true);
    setError("");
    setErrores({});
    if (claseBien === "INMUEBLE") {
      const resultado = await buscarInmueblePorNumeroActionTR(numero);
      setBuscandoBien(false);
      if (!resultado.ok) {
        setError(resultado.mensaje);
        return;
      }
      setBusquedaRealizada(true);
      setBienEncontrado(resultado.inmueble);
      if (resultado.inmueble) {
        const registro = resultado.inmueble;
        setValoresPorClase((actuales) => ({
          ...actuales,
          INMUEBLE: {
            numero_inmueble: registro.numero_inmueble,
            provincia_id: registro.provincia_id ?? "",
            municipio_id: registro.municipio_id ?? "",
            codigo_catastral: registro.codigo_catastral ?? "",
            folio_real: registro.folio_real ?? "",
            direccion: registro.direccion,
            superficie_transferida: registro.superficie_transferida ?? "",
            localidad: registro.localidad ?? "",
            zona: registro.zona ?? "",
            superficie_total: registro.superficie_total,
            tipo_inmueble: registro.tipo_inmueble ?? "",
            ambito: registro.ambito ?? "",
            valor_catastral: registro.valor_catastral ?? "",
            unidad_medida: normalizarUnidadMedida(registro.unidad_medida),
            gestion_catastro: String(registro.gestion_catastro),
          },
        }));
        if (registro.provincia_id) {
          setCargandoMunicipios(true);
          const opciones = await listarMunicipiosInmuebleActionTR(
            registro.provincia_id,
          );
          setMunicipios(opciones);
          setCargandoMunicipios(false);
        }
      } else {
        setValoresPorClase((actuales) => ({
          ...actuales,
          INMUEBLE: { ...actuales.INMUEBLE, numero_inmueble: numero },
        }));
        toast.info(
          "Inmueble no encontrado",
          "Complete los datos para registrarlo.",
        );
      }
    } else {
      const resultado = await buscarMueblePorNumeroActionTR(numero);
      setBuscandoBien(false);
      if (!resultado.ok) {
        setError(resultado.mensaje);
        return;
      }
      setBusquedaRealizada(true);
      setBienEncontrado(resultado.mueble);
      if (resultado.mueble) {
        const registro = resultado.mueble;
        setValoresPorClase((actuales) => ({
          ...actuales,
          MUEBLE: {
            ...actuales.MUEBLE,
            numero_mueble: registro.numero_mueble,
            tipo_bien: registro.tipo_bien,
            descripcion: registro.descripcion,
            matricula: registro.matricula ?? "",
            marca: registro.marca ?? "",
            modelo: registro.modelo ?? "",
            anio: registro.anio == null ? "" : String(registro.anio),
            placa: registro.placa ?? "",
            valor: registro.valor ?? "",
            detalle: registro.detalle ? JSON.stringify(registro.detalle) : "",
            eslora: registro.eslora ?? "",
            material_construccion: registro.material_construccion ?? "",
            potencia_motor: registro.potencia_motor ?? "",
            cilindrada: registro.cilindrada ?? "",
            procedencia: registro.procedencia ?? "",
            tipo_casco: registro.tipo_casco ?? "",
            tipo_vehiculo: registro.tipo_vehiculo ?? "",
          },
        }));
      } else {
        setValoresPorClase((actuales) => ({
          ...actuales,
          MUEBLE: { ...actuales.MUEBLE, numero_mueble: numero },
        }));
        toast.info(
          "Mueble no encontrado",
          "Complete los datos para registrarlo.",
        );
      }
    }
  }

  function seleccionarBienEncontrado() {
    if (
      claseBien === "INMUEBLE" &&
      bienEncontrado &&
      "numero_inmueble" in bienEncontrado
    ) {
      setInmuebleId(bienEncontrado.id);
    } else if (
      claseBien === "MUEBLE" &&
      bienEncontrado &&
      "numero_mueble" in bienEncontrado
    ) {
      setMuebleId(bienEncontrado.id);
    }
    onGuardadoChange(false);
    toast.success(
      "Bien seleccionado",
      "Se asociará al trámite al guardar los datos de transmisión.",
    );
  }

  function construirDetalleMueble(valoresMueble: Valores): string {
    const detalleTexto = String(valoresMueble.detalle ?? "").trim();
    let detalle: Record<string, unknown> = {};
    if (detalleTexto) {
      try {
        const parseado: unknown = JSON.parse(detalleTexto);
        if (
          typeof parseado === "object" &&
          parseado !== null &&
          !Array.isArray(parseado)
        ) {
          detalle = parseado as Record<string, unknown>;
        }
      } catch {
        detalle = {};
      }
    }
    return Object.keys(detalle).length ? JSON.stringify(detalle) : "";
  }

  async function guardar() {
    setError("");
    setErrores({});
    if (bienEncontrado && !bienIdActual) {
      setError(
        "Seleccione el bien encontrado antes de guardar la transmisión.",
      );
      return;
    }
    if (!bienIdActual && !busquedaRealizada) {
      setError(
        `Busque primero el ${claseBien === "INMUEBLE" ? "inmueble" : "mueble"} por su número.`,
      );
      return;
    }
    if (!fechaHecho || !baseDocumental.trim()) {
      const requeridos = {
        ...(!fechaHecho
          ? { fecha_hecho_generador: "Ingrese la fecha del hecho generador." }
          : {}),
        ...(!baseDocumental.trim()
          ? { base_imponible_doc: "Ingrese la base documental." }
          : {}),
      };
      setErrores(requeridos);
      setError("Complete los datos obligatorios de la transmisión.");
      return;
    }
    if (
      claseBien === "INMUEBLE" &&
      !inmuebleId &&
      (!String(valores.latitud ?? "").trim() ||
        !String(valores.longitud ?? "").trim())
    ) {
      setErrores({ latitud: "Marque la ubicación del inmueble en el mapa." });
      setError(
        "Seleccione la georreferenciación del inmueble antes de registrarlo.",
      );
      return;
    }
    if (!/^\d+(\.\d{1,2})?$/.test(baseDocumental.trim())) {
      setErrores({
        base_imponible_doc: "Ingrese un monto válido con hasta 2 decimales.",
      });
      return;
    }

    const esMuebleOtros =
      claseBien === "MUEBLE" && String(valores.tipo_bien ?? "") === "OTROS";
    const valoresMuebleFinal = esMuebleOtros
      ? {
          ...valores,
          matricula: "",
          marca: "",
          modelo: "",
          anio: "",
          placa: "",
          valor: "",
          detalle: "",
          eslora: "",
          material_construccion: "",
          potencia_motor: "",
          cilindrada: "",
          procedencia: "",
          tipo_casco: "",
          tipo_vehiculo: "",
        }
      : valores;

    const valoresParaValidar =
      claseBien === "MUEBLE"
        ? {
            ...valoresMuebleFinal,
            detalle: esMuebleOtros
              ? ""
              : construirDetalleMueble(valoresMuebleFinal),
          }
        : valores;
    const schema =
      claseBien === "INMUEBLE"
        ? inmuebleId
          ? inmuebleSchema
          : nuevoInmuebleSchema
        : muebleSchema;
    const validacion = validarFormulario(schema, valoresParaValidar);
    if (!validacion.ok) {
      setErrores(validacion.errores);
      setError(validacion.mensaje);
      return;
    }

    setGuardando(true);
    let bienId: string | null =
      claseBien === "INMUEBLE" ? inmuebleId : muebleId;
    let errorBien = "";
    let erroresBien: Record<string, string> | undefined;
    if (claseBien === "INMUEBLE") {
      if (bienId) {
        const resultado = await actualizarInmuebleActionTR(bienId, valores);
        if (!resultado.ok) {
          errorBien = resultado.mensaje;
          erroresBien = resultado.errores;
        }
      } else {
        const resultado = await crearInmuebleActionTR(valores);
        if (!resultado.ok) {
          errorBien = resultado.mensaje;
          erroresBien = resultado.errores;
        } else {
          bienId = resultado.id;
          setInmuebleId(bienId);
        }
      }
    } else if (bienId) {
      const resultado = await actualizarMuebleActionTR(
        bienId,
        valoresParaValidar,
      );
      if (!resultado.ok) {
        errorBien = resultado.mensaje;
        erroresBien = resultado.errores;
      }
    } else {
      const resultado = await crearMuebleActionTR(valoresParaValidar);
      if (!resultado.ok) {
        errorBien = resultado.mensaje;
        erroresBien = resultado.errores;
      } else {
        bienId = resultado.id;
        setMuebleId(bienId);
      }
    }

    if (errorBien) {
      setGuardando(false);
      setError(errorBien);
      if (erroresBien) setErrores(erroresBien);
      return;
    }
    if (!bienId) {
      setGuardando(false);
      setError("No se obtuvo el identificador del bien registrado.");
      return;
    }

    const resultadoTransmision = await guardarDatosBienTransmisionActionTR(
      transmisionId,
      {
        inmueble_id: claseBien === "INMUEBLE" ? bienId : null,
        mueble_id: claseBien === "MUEBLE" ? bienId : null,
        fecha_hecho_generador: fechaHecho,
        fecha_liquidacion: fechaHoyLocal(),
        superficie_trans:
          claseBien === "INMUEBLE" ? superficieTransmitida || null : null,
        base_imponible_doc: baseDocumental.trim(),
        base_imponible_dec: baseDeclarada.trim() || null,
        observaciones: observaciones.trim() || null,
      },
    );
    setGuardando(false);
    if (!resultadoTransmision.ok) {
      if (claseBien === "INMUEBLE") setInmuebleId(bienId);
      else setMuebleId(bienId);
      setError(
        `El bien se guardó, pero no se pudieron asociar los datos a la liquidación: ${resultadoTransmision.mensaje}`,
      );
      return;
    }

    if (claseBien === "INMUEBLE") {
      setInmuebleId(bienId);
    } else {
      setMuebleId(bienId);
    }
    onGuardadoChange(true);
    toast.success(
      "Bien y datos de transmisión guardados",
      "La información quedó registrada en el catálogo de bienes y en la liquidación.",
    );
  }

  const camposInmueble = INMUEBLE_CAMPOS;
  const camposMuebleComunes = MUEBLE_CAMPOS_COMUNES;
  const tipoBienActual = String(valores.tipo_bien ?? "VEHICULO") as TipoBien;
  const camposMueblePorTipo =
    MUEBLE_CAMPOS_POR_TIPO[tipoBienActual] ?? MUEBLE_CAMPOS_POR_TIPO.VEHICULO;
  const latitudSeleccionada = String(valores.latitud ?? "").trim()
    ? Number(valores.latitud)
    : null;
  const longitudSeleccionada = String(valores.longitud ?? "").trim()
    ? Number(valores.longitud)
    : null;

  if (cargando) {
    return (
      <Paper
        variant="outlined"
        sx={{
          p: 5,
          borderRadius: 2,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <CircularProgress size={28} />
      </Paper>
    );
  }

  return (
    <Box
      sx={{
        width: "100%",
        minWidth: 0,
        mx: "auto",
      }}
    >
      <Stack spacing={2}>
        <Paper
          variant="outlined"
          sx={{ p: { xs: 1.5, sm: 2, md: 2.5 }, borderRadius: 2 }}
        >
          <EncabezadoSeccion
            numero="1"
            titulo="Buscar o registrar el bien"
            detalle="Busque el número en el catálogo. Si no existe, regístrelo aquí."
            completado={Boolean(bienIdActual)}
          />

          <Stack spacing={2}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.5}
              sx={{ alignItems: { sm: "center" } }}
            >
              <TextField
                select
                size="small"
                label="Clase de bien"
                required
                value={claseBien}
                onChange={(event) =>
                  cambiarClaseBien(event.target.value as ClaseBien)
                }
                sx={{ minWidth: { sm: 420 } }}
              >
                <MenuItem value="INMUEBLE">Inmueble</MenuItem>
                <MenuItem value="MUEBLE">Mueble u otro bien</MenuItem>
              </TextField>
              {claseBien === "MUEBLE" ? (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={modoOtros}
                      disabled={generandoCodigoOtros || Boolean(bienIdActual)}
                      onChange={(event) =>
                        void activarModoOtros(event.target.checked)
                      }
                    />
                  }
                  label={generandoCodigoOtros ? "Generando código…" : "Otros"}
                />
              ) : null}
            </Stack>

            {modoOtros && !bienIdActual ? (
              <Paper
                variant="outlined"
                sx={{
                  p: { xs: 1.5, sm: 2 },
                  borderRadius: 2,
                  borderColor: "primary.main",
                  borderWidth: 1.5,
                }}
              >
                <Alert severity="info" sx={{ mb: 2 }}>
                  Se generó el código <strong>{numeroBusqueda}</strong>.
                  Complete la descripción del bien para registrarlo.
                </Alert>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                    gap: 1.5,
                  }}
                >
                  <TextField
                    size="small"
                    label="Número de mueble"
                    value={numeroBusqueda}
                    slotProps={{ htmlInput: { readOnly: true } }}
                  />
                  <TextField
                    size="small"
                    label="Tipo de bien"
                    value="OTROS"
                    slotProps={{ htmlInput: { readOnly: true } }}
                  />
                  <TextField
                    size="small"
                    label="Descripción del bien"
                    required
                    multiline
                    minRows={2}
                    value={String(valores.descripcion ?? "")}
                    onChange={(event) =>
                      cambiarValor("descripcion", event.target.value)
                    }
                    error={Boolean(errores.descripcion)}
                    helperText={errores.descripcion ?? "Máx. 250 caracteres"}
                    slotProps={{ htmlInput: { maxLength: 250 } }}
                    sx={{ gridColumn: { sm: "1 / -1" } }}
                  />
                </Box>
              </Paper>
            ) : bienIdActual ? (
              <Paper
                variant="outlined"
                sx={{
                  p: 1.75,
                  borderRadius: 2,
                  borderColor: VERDE_BORDE,
                  borderWidth: 1.5,
                  bgcolor: VERDE_BG,
                }}
              >
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={1.5}
                  sx={{ alignItems: { sm: "center" } }}
                >
                  <Avatar
                    sx={{
                      width: 40,
                      height: 40,
                      bgcolor: "success.main",
                    }}
                  >
                    <CheckCircleOutlineOutlinedIcon />
                  </Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                      variant="caption"
                      color="success.dark"
                      sx={{
                        fontWeight: 800,
                        textTransform: "uppercase",
                        letterSpacing: 0.4,
                        fontSize: 12,
                      }}
                    >
                      Bien asociado al trámite
                    </Typography>
                    <Typography sx={{ fontWeight: 700 }} noWrap>
                      {claseBien === "INMUEBLE"
                        ? `Inmueble ${String(valores.numero_inmueble ?? "")}`
                        : `Mueble ${String(valores.numero_mueble ?? "")}`}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {String(
                        valores.direccion ??
                          valores.descripcion ??
                          "Bien asociado al trámite",
                      )}
                    </Typography>
                  </Box>
                  <Button
                    color="inherit"
                    size="small"
                    variant="outlined"
                    onClick={reiniciarBusqueda}
                    sx={{ textTransform: "none", flexShrink: 0 }}
                  >
                    Cambiar bien
                  </Button>
                </Stack>
              </Paper>
            ) : modoOtros ? null : (
              <>
                <Box>
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: 0.4,
                      fontSize: 12,
                      color: "text.secondary",
                      display: "block",
                      mb: 1,
                    }}
                  >
                    Buscar en el catálogo
                  </Typography>
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: {
                        xs: "1fr",
                        sm: "minmax(0, 1fr) auto",
                      },
                      gap: 1.5,
                      alignItems: "start",
                    }}
                  >
                    <TextField
                      size="small"
                      label={
                        claseBien === "INMUEBLE"
                          ? "Número de inmueble"
                          : "Número de mueble"
                      }
                      value={numeroBusqueda}
                      onChange={(event) =>
                        cambiarNumeroBusqueda(event.target.value)
                      }
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          void buscarBien();
                        }
                      }}
                      error={Boolean(errores.numero)}
                      helperText={
                        errores.numero ??
                        "Ingrese el número con el que está registrado."
                      }
                      slotProps={{ htmlInput: { maxLength: 50 } }}
                    />
                    <Button
                      variant="contained"
                      onClick={() => void buscarBien()}
                      disabled={buscandoBien || !numeroBusqueda.trim()}
                      startIcon={
                        buscandoBien ? (
                          <CircularProgress size={16} color="inherit" />
                        ) : (
                          <SearchOutlinedIcon />
                        )
                      }
                      sx={{
                        textTransform: "none",
                        fontWeight: 700,
                        minHeight: 40,
                        px: 2.5,
                      }}
                    >
                      {buscandoBien ? "Buscando…" : "Buscar"}
                    </Button>
                  </Box>
                </Box>

                {bienEncontrado ? (
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 1.75,
                      borderRadius: 2,
                      borderColor: "primary.main",
                      borderWidth: 1.5,
                    }}
                  >
                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      spacing={1.5}
                      sx={{ alignItems: { sm: "center" } }}
                    >
                      <Avatar
                        sx={{
                          width: 40,
                          height: 40,
                          bgcolor: "primary.main",
                        }}
                      >
                        <CheckCircleOutlineOutlinedIcon />
                      </Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                          variant="caption"
                          color="primary.main"
                          sx={{
                            fontWeight: 800,
                            textTransform: "uppercase",
                            letterSpacing: 0.4,
                            fontSize: 12,
                          }}
                        >
                          Coincidencia encontrada
                        </Typography>
                        <Typography sx={{ fontWeight: 700 }} noWrap>
                          {claseBien === "INMUEBLE"
                            ? (bienEncontrado as Inmueble).numero_inmueble
                            : (bienEncontrado as Mueble).numero_mueble}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {claseBien === "INMUEBLE"
                            ? (bienEncontrado as Inmueble).direccion
                            : (bienEncontrado as Mueble).descripcion}
                        </Typography>
                      </Box>
                      <Button
                        variant="contained"
                        onClick={seleccionarBienEncontrado}
                        sx={{
                          textTransform: "none",
                          fontWeight: 700,
                          flexShrink: 0,
                        }}
                      >
                        Usar este bien
                      </Button>
                    </Stack>
                  </Paper>
                ) : null}

                {busquedaRealizada && !bienEncontrado ? (
                  <Paper
                    variant="outlined"
                    sx={{
                      p: { xs: 1.5, sm: 2 },
                      borderRadius: 2,
                      borderColor: "divider",
                    }}
                  >
                    <Alert severity="info" sx={{ mb: 2 }}>
                      No encontramos un bien con el número{" "}
                      <strong>{numeroBusqueda.trim()}</strong>. Complete sus
                      datos para registrarlo.
                    </Alert>

                    <Typography
                      variant="caption"
                      sx={{
                        fontWeight: 700,
                        textTransform: "uppercase",
                        letterSpacing: 0.4,
                        fontSize: 12,
                        color: "text.secondary",
                        display: "block",
                        mb: 1.5,
                      }}
                    >
                      Datos del{" "}
                      {claseBien === "INMUEBLE" ? "inmueble" : "mueble"}
                    </Typography>

                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                        gap: 1.5,
                      }}
                    >
                      {[
                        ...(claseBien === "INMUEBLE"
                          ? camposInmueble
                          : camposMuebleComunes),
                        ...(claseBien === "MUEBLE" ? camposMueblePorTipo : []),
                      ].map((campo) => (
                        <TextField
                          key={campo.name}
                          size="small"
                          select={"select" in campo && campo.select}
                          label={campo.label}
                          required={"required" in campo && campo.required}
                          type={"type" in campo ? campo.type : "text"}
                          value={String(valores[campo.name] ?? "")}
                          onChange={(event) => {
                            const valor = event.target.value;
                            if (campo.name === "provincia_id") {
                              void seleccionarProvinciaInmueble(valor);
                            } else if (campo.name === "municipio_id") {
                              seleccionarMunicipioInmueble(valor);
                            } else {
                              void cambiarValor(campo.name, valor);
                            }
                          }}
                          slotProps={{
                            htmlInput: {
                              ...("max" in campo
                                ? { maxLength: campo.max }
                                : {}),
                              ...(campo.name === "anio"
                                ? { min: 1900, max: 2100 }
                                : {}),
                              ...(campo.name === "numero_mueble" && modoOtros
                                ? { readOnly: true }
                                : {}),
                            },
                          }}
                          error={Boolean(errores[campo.name])}
                          helperText={
                            errores[campo.name] ??
                            (campo.name === "provincia_id" && cargandoProvincias
                              ? "Cargando provincias..."
                              : campo.name === "municipio_id"
                                ? cargandoMunicipios
                                  ? "Cargando municipios..."
                                  : valores.provincia_id
                                    ? "Al elegir el municipio, el mapa tomará sus coordenadas como base."
                                    : "Seleccione primero una provincia."
                                : undefined) ??
                            ("max" in campo
                              ? `Máx. ${campo.max} caracteres`
                              : undefined)
                          }
                          disabled={
                            (campo.name === "provincia_id" &&
                              cargandoProvincias) ||
                            (campo.name === "municipio_id" &&
                              (!valores.provincia_id || cargandoMunicipios))
                          }
                          multiline={campo.name === "descripcion"}
                          minRows={campo.name === "descripcion" ? 2 : undefined}
                          sx={{
                            gridColumn: {
                              sm:
                                "full" in campo && campo.full
                                  ? "1 / -1"
                                  : "auto",
                            },
                          }}
                        >
                          {campo.name === "provincia_id"
                            ? provincias.map((provincia) => (
                                <MenuItem
                                  key={provincia.id}
                                  value={provincia.id}
                                >
                                  {provincia.nombre} ·{" "}
                                  {provincia.departamento_nombre}
                                </MenuItem>
                              ))
                            : campo.name === "municipio_id"
                              ? municipios.map((municipio) => (
                                  <MenuItem
                                    key={municipio.id}
                                    value={municipio.id}
                                  >
                                    {municipio.nombre} ·{" "}
                                    {municipio.codigo_municipio}
                                  </MenuItem>
                                ))
                              : String(campo.name) === "tipo_inmueble"
                                ? TIPOS_INMUEBLE.map((tipo) => (
                                    <MenuItem key={tipo} value={tipo}>
                                      {tipo}
                                    </MenuItem>
                                  ))
                                : campo.name === "ambito"
                                  ? AMBITOS_INMUEBLE.map((valor) => (
                                      <MenuItem key={valor} value={valor}>
                                        {valor}
                                      </MenuItem>
                                    ))
                                  : campo.name === "tipo_bien"
                                    ? TIPOS_BIEN.map((tipo) => (
                                        <MenuItem key={tipo} value={tipo}>
                                          {tipo}
                                        </MenuItem>
                                      ))
                                    : campo.name === "tipo_casco"
                                      ? TIPOS_CASCO.map((tipo) => (
                                          <MenuItem key={tipo} value={tipo}>
                                            {tipo}
                                          </MenuItem>
                                        ))
                                      : campo.name === "tipo_vehiculo"
                                        ? TIPOS_VEHICULO.map((tipo) => (
                                            <MenuItem key={tipo} value={tipo}>
                                              {tipo}
                                            </MenuItem>
                                          ))
                                        : campo.name === "unidad_medida"
                                          ? UNIDADES_MEDIDA.map((unidad) => (
                                              <MenuItem
                                                key={unidad}
                                                value={unidad}
                                              >
                                                {unidad}
                                              </MenuItem>
                                            ))
                                          : null}
                        </TextField>
                      ))}
                    </Box>

                    {claseBien === "INMUEBLE" ? (
                      <Box sx={{ mt: 2 }}>
                        <UbicacionInmueblePicker
                          latitud={
                            latitudSeleccionada !== null &&
                            Number.isFinite(latitudSeleccionada)
                              ? latitudSeleccionada
                              : null
                          }
                          longitud={
                            longitudSeleccionada !== null &&
                            Number.isFinite(longitudSeleccionada)
                              ? longitudSeleccionada
                              : null
                          }
                          onChange={(latitud, longitud, direccion) => {
                            setValoresPorClase((actuales) => {
                              const inmuebleActual = actuales.INMUEBLE;
                              return {
                                ...actuales,
                                INMUEBLE: {
                                  ...inmuebleActual,
                                  latitud: latitud.toFixed(7),
                                  longitud: longitud.toFixed(7),
                                  ...(direccion &&
                                  !String(inmuebleActual.direccion ?? "").trim()
                                    ? { direccion }
                                    : {}),
                                },
                              };
                            });
                            setErrores((actuales) => {
                              const siguientes = { ...actuales };
                              delete siguientes.latitud;
                              return siguientes;
                            });
                            onGuardadoChange(false);
                          }}
                        />
                        {errores.latitud ? (
                          <Typography
                            color="error"
                            variant="caption"
                            sx={{ display: "block", mt: 0.75 }}
                          >
                            {errores.latitud}
                          </Typography>
                        ) : null}
                      </Box>
                    ) : null}
                  </Paper>
                ) : null}
              </>
            )}
          </Stack>
        </Paper>

        <Paper
          variant="outlined"
          sx={{ p: { xs: 1.5, sm: 2, md: 2.5 }, borderRadius: 2 }}
        >
          <EncabezadoSeccion
            numero="2"
            titulo="Datos de la transmisión"
            detalle="Registre fecha del hecho y valores que respaldan el cálculo."
            completado={Boolean(fechaHecho && baseDocumental)}
          />

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              columnGap: 3,
              rowGap: 2.5,
            }}
          >
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
                Fechas
              </Typography>

              <Stack spacing={2}>
                <DateField
                  label="Fecha del hecho generador"
                  required
                  value={fechaHecho}
                  onChange={(valor) => {
                    setFechaHecho(valor);
                    onGuardadoChange(false);
                  }}
                  error={Boolean(errores.fecha_hecho_generador)}
                  helperText={errores.fecha_hecho_generador}
                />

                <Box
                  sx={{
                    p: 1.25,
                    borderRadius: 1.5,
                    border: "1px solid",
                    borderColor: "success.main",
                    bgcolor: "rgba(46, 125, 50, 0.06)",
                  }}
                >
                  <TextField
                    size="small"
                    fullWidth
                    label="Fecha de liquidación"
                    type="date"
                    value={fechaLiquidacion}
                    disabled
                    helperText="Se asigna automáticamente al generar la liquidación."
                    slotProps={{
                      htmlInput: { readOnly: true },
                      inputLabel: { shrink: true },
                    }}
                    sx={{
                      "& .MuiInputBase-input": {
                        color: "text.primary",
                      },
                    }}
                  />
                </Box>
              </Stack>
            </Box>

            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
                Bases y características
              </Typography>

              <Stack spacing={2}>
                <TextField
                  size="small"
                  label="Base documental (Bs.)"
                  type="number"
                  required
                  value={baseDocumental}
                  onChange={(event) => {
                    setBaseDocumental(event.target.value);
                    onGuardadoChange(false);
                  }}
                  error={Boolean(errores.base_imponible_doc)}
                  helperText={
                    errores.base_imponible_doc ??
                    "Monto que figura en el documento."
                  }
                  slotProps={{ htmlInput: { min: 0, step: "0.01" } }}
                />

                <TextField
                  size="small"
                  label="Base declarada (Bs.)"
                  type="number"
                  value={baseDeclarada}
                  onChange={(event) => {
                    setBaseDeclarada(event.target.value);
                    onGuardadoChange(false);
                  }}
                  helperText="Valor declarado por las partes."
                  slotProps={{ htmlInput: { min: 0, step: "0.01" } }}
                />

                {claseBien === "INMUEBLE" ? (
                  <TextField
                    size="small"
                    label="Superficie transmitida (m²)"
                    type="number"
                    value={superficieTransmitida}
                    onChange={(event) => {
                      setSuperficieTransmitida(event.target.value);
                      onGuardadoChange(false);
                    }}
                    helperText="Solo si la transmisión es parcial."
                    slotProps={{ htmlInput: { min: 0, step: "0.01" } }}
                  />
                ) : null}
              </Stack>
            </Box>

            <TextField
              fullWidth
              multiline
              minRows={2}
              size="small"
              label="Observaciones"
              value={observaciones}
              onChange={(event) => {
                setObservaciones(event.target.value);
                onGuardadoChange(false);
              }}
              sx={{ gridColumn: { md: "1 / -1" } }}
            />
          </Box>
          <Divider sx={{ my: 2 }} />

          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              alignItems: "center",
            }}
          >
            <Button
              variant="contained"
              onClick={() => void guardar()}
              disabled={
                guardando ||
                (!bienIdActual && !busquedaRealizada) ||
                Boolean(bienEncontrado && !bienIdActual)
              }
              startIcon={
                guardando ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <SaveOutlinedIcon />
                )
              }
              sx={{
                textTransform: "none",
                fontWeight: 700,
                px: 3,
                minHeight: 40,
                width: { xs: "100%", sm: "auto" },
              }}
            >
              {guardando
                ? "Guardando…"
                : bienIdActual
                  ? "Guardar cambios"
                  : busquedaRealizada
                    ? "Registrar bien y transmisión"
                    : "Busque el bien para continuar"}
            </Button>
          </Box>
        </Paper>
      </Stack>
    </Box>
  );
}
