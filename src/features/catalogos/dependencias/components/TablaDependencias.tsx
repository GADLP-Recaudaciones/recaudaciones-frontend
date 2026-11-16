"use client";

import { dependenciaSchema } from "../schemas/dependencia.schema";
/**
 * Módulo: Catálogos
 * Archivo: TablaDependencias.tsx
 *
 * Listado y formulario de dependencias institucionales.
 */

import type { GridColDef } from "@mui/x-data-grid";
import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import type { CampoFormulario } from "@/features/shared/crud/tipos";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import type { Dependencia } from "../tipos";
import {
  actualizarDependenciaAction,
  cambiarEstadoDependenciaAction,
  crearDependenciaAction,
  listarDependenciasAction,
} from "../acciones";

const CAMPOS_DEPENDENCIA: CampoFormulario[] = [
  { nombre: "codigo", etiqueta: "Código", requerido: true, maxLength: 20 },
  { nombre: "abreviacion", etiqueta: "Abreviación", requerido: true, maxLength: 30 },
  { nombre: "nombre", etiqueta: "Nombre", requerido: true, maxLength: 200, ancho: 12 },
];

export function TablaDependencias() {
  const columnas: GridColDef<Dependencia>[] = [
    { field: "codigo", headerName: "Código", minWidth: 130, flex: 0.5 },
    { field: "nombre", headerName: "Nombre", minWidth: 280, flex: 1.6 },
    { field: "abreviacion", headerName: "Abreviación", minWidth: 130, flex: 0.6 },
    {
      field: "es_unidad_desconcentrada",
      headerName: "Desconcentrada",
      minWidth: 130,
      flex: 0.5,
      valueGetter: (_valor, fila) => (fila.es_unidad_desconcentrada ? "Sí" : "No"),
    },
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
    <TablaRecurso<Dependencia>
      cargar={listarDependenciasAction}
      esquema={dependenciaSchema}
      columnas={columnas}
      campos={CAMPOS_DEPENDENCIA}
      valoresIniciales={(fila) => ({
        codigo: fila?.codigo ?? "",
        abreviacion: fila?.abreviacion ?? "",
        nombre: fila?.nombre ?? "",
      })}
      crear={crearDependenciaAction}
      actualizar={actualizarDependenciaAction}
      cambiarEstado={cambiarEstadoDependenciaAction}
      permisos={{
        crear: PERMISOS.dependenciaGestionar,
        editar: PERMISOS.dependenciaGestionar,
        estado: PERMISOS.dependenciaGestionar,
      }}
      etiquetaCrear="Nueva dependencia"
      etiquetaEntidad="dependencia"
      searchPlaceholder="Buscar por código, nombre o abreviación…"
    />
  );
}
