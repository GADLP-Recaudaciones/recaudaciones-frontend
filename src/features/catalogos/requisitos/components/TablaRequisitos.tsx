"use client";

import { requisitoCatalogoSchema } from "../schemas/requisito.schema";
/**
 * Módulo: Catálogos
 * Archivo: TablaRequisitos.tsx
 *
 * Listado y formulario del catálogo de requisitos.
 */

import type { GridColDef } from "@mui/x-data-grid";
import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import type { CampoFormulario } from "@/features/shared/crud/tipos";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import type { RequisitoCatalogo } from "../tipos";
import {
  actualizarRequisitoCatalogoAction,
  cambiarEstadoRequisitoCatalogoAction,
  crearRequisitoCatalogoAction,
  listarRequisitosCatalogoAction,
} from "../acciones";

function generarCodigoRequisito(nombre: string): string {
  return nombre
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleUpperCase("es-BO")
    .trim()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 50)
    .replace(/_+$/g, "");
}

const CAMPOS_REQUISITO: CampoFormulario[] = [
  { nombre: "nombre", etiqueta: "Nombre", requerido: true, maxLength: 300 },
  {
    nombre: "codigo",
    etiqueta: "Código",
    requerido: true,
    soloLectura: true,
    maxLength: 50,
    ayuda: "Se genera automáticamente a partir del nombre.",
    generarAlCambiar: {
      campoOrigen: "nombre",
      generar: generarCodigoRequisito,
    },
  },
  {
    nombre: "descripcion",
    etiqueta: "Descripción",
    tipo: "multiline",
    requerido: true,
    maxLength: 300,
  },
];

export function TablaRequisitos() {
  const columnas: GridColDef<RequisitoCatalogo>[] = [
    { field: "nombre", headerName: "Nombre", minWidth: 220, flex: 1 },
    { field: "codigo", headerName: "Código", minWidth: 150, flex: 0.6 },
    { field: "descripcion", headerName: "Descripción", minWidth: 320, flex: 2 },
    {
      field: "estado",
      headerName: "Estado",
      minWidth: 110,
      flex: 0.5,
      sortable: false,
      renderCell: (parametros) => <EtiquetaEstado estado={parametros.row.estado} />,
    },
  ];

  return (
    <TablaRecurso<RequisitoCatalogo>
      cargar={listarRequisitosCatalogoAction}
      esquema={requisitoCatalogoSchema}
      columnas={columnas}
      campos={CAMPOS_REQUISITO}
      valoresIniciales={(fila) => ({
        nombre: fila?.nombre ?? "",
        codigo: fila?.codigo ?? "",
        descripcion: fila?.descripcion ?? "",
      })}
      crear={crearRequisitoCatalogoAction}
      actualizar={actualizarRequisitoCatalogoAction}
      cambiarEstado={cambiarEstadoRequisitoCatalogoAction}
      permisos={{
        crear: PERMISOS.requisitoGestionar,
        editar: PERMISOS.requisitoGestionar,
        estado: PERMISOS.requisitoGestionar,
      }}
      etiquetaCrear="Nuevo requisito"
      etiquetaEntidad="requisito"
      searchPlaceholder="Buscar por nombre, código o descripción…"
      mostrarRefrescar
      erroresServidorComoToast
    />
  );
}
