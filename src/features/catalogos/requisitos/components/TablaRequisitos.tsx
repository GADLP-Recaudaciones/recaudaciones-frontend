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
import { SelectorEstado } from "@/features/seguridad/comun/components/SelectorEstado";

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
      renderCell: (parametros) => (
        <EtiquetaEstado estado={parametros.row.estado} />
      ),
    },
    {
      field: "_user_created",
      headerName: "Creado por",
      minWidth: 150,
      flex: 0.7,
      sortable: false,
      valueFormatter: (value) => value || "—",
    },
    {
      field: "_created_at",
      headerName: "Fecha de creación",
      minWidth: 180,
      flex: 0.8,
      sortable: false,
      valueFormatter: (value) =>
        value ? new Date(value).toLocaleString("es-BO") : "—",
    },
    {
      field: "_updated_at",
      headerName: "Última actualización",
      minWidth: 220,
      flex: 1,
      sortable: false,
      valueFormatter: (value) =>
        value ? new Date(value).toLocaleString("es-BO") : "—",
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
      filtrosDinamicos={(parametros, actualizarFiltro) => (
        <SelectorEstado
          valor={String(parametros.status ?? "TODOS")}
          onChange={(valor) => actualizarFiltro("status", valor)}
        />
      )}
      etiquetaCrear="Nuevo requisito"
      etiquetaEntidad="requisito"
      searchPlaceholder="Buscar por nombre, código o descripción…"
      mostrarRefrescar
      erroresServidorComoToast
    />
  );
}
