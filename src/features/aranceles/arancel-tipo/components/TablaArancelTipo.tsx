"use client";

/**
 * Módulo: Aranceles
 * Archivo: TablaTiposArancel.tsx
 *
 * Listado y formulario de tipos de arancel.
 */

import { useMemo } from "react";
import type { GridColDef } from "@mui/x-data-grid";

import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import type { CampoFormulario } from "@/features/shared/crud/tipos";

import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";

import type { TipoArancel } from "../tipos";

import {
  actualizarTipoArancelAction,
  cambiarEstadoTipoArancelAction,
  crearTipoArancelAction,
  listarTiposArancelAction,
} from "../acciones";
import { tipoArancelSchema } from "../schemas/arancel-tipo.schema";

export function TablaTiposArancel() {
  const campos = useMemo<CampoFormulario[]>(
    () => [
      {
        nombre: "nombre",
        etiqueta: "Nombre",
        requerido: true,
        maxLength: 150,
      },
      {
        nombre: "tipo",
        etiqueta: "Tipo",
        requerido: true,
        maxLength: 50,
      },
      {
        nombre: "grupo",
        etiqueta: "Grupo",
        requerido: true,
        maxLength: 100,
      },
    ],
    [],
  );

  const columnas: GridColDef<TipoArancel>[] = [
    {
      field: "codigo",
      headerName: "Código",
      minWidth: 180,
      flex: 0.8,
    },
    {
      field: "nombre",
      headerName: "Nombre",
      minWidth: 220,
      flex: 1.2,
    },
    {
      field: "tipo",
      headerName: "Tipo",
      minWidth: 150,
      flex: 0.7,
    },
    {
      field: "grupo",
      headerName: "Grupo",
      minWidth: 180,
      flex: 0.8,
    },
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
  ];

  return (
    <TablaRecurso<TipoArancel>
      cargar={listarTiposArancelAction}
      esquema={tipoArancelSchema}
      columnas={columnas}
      campos={campos}
      valoresIniciales={(fila) => ({
        nombre: fila?.nombre ?? "",
        tipo: fila?.tipo ?? "",
        grupo: fila?.grupo ?? "",
      })}
      crear={crearTipoArancelAction}
      actualizar={actualizarTipoArancelAction}
      cambiarEstado={cambiarEstadoTipoArancelAction}
      permisos={{
        crear: PERMISOS.arancelTipoCrear,
        editar: PERMISOS.arancelTipoEditar,
        estado: PERMISOS.arancelTipoGestionar,
      }}
      etiquetaCrear="Nuevo tipo de arancel"
      etiquetaEntidad="tipo de arancel"
      searchPlaceholder="Buscar por código, nombre, tipo o grupo…"
    />
  );
}
