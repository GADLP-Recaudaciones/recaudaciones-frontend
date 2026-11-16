"use client";

import { arancelRequisitoSchema } from "../schemas/arancel-requisito.schema";
/**
 * Módulo: Aranceles
 * Archivo: TablaArancelesRequisito.tsx
 *
 * Listado y formulario de requisitos por tipo de trámite.
 */

import { useMemo } from "react";
import type { GridColDef } from "@mui/x-data-grid";
import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import type { CampoFormulario } from "@/features/shared/crud/tipos";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import type { OpcionSelect } from "@/features/shared/crud/tipos";
import { etiquetaOpcion } from "@/features/shared/utils/opciones";
import type { ArancelRequisito } from "../tipos";
import {
  actualizarArancelRequisitoAction,
  cambiarEstadoArancelRequisitoAction,
  crearArancelRequisitoAction,
  listarArancelesRequisitoAction,
} from "../acciones";
import { useArancelOpciones } from "../../comun/components/ArancelOpciones";

function etiquetaDe(opciones: OpcionSelect[], id: string | null): string {
  return etiquetaOpcion(opciones, id);
}

export function TablaArancelesRequisito() {
  const { tiposTramite, requisitos } = useArancelOpciones();

  const campos = useMemo<CampoFormulario[]>(
    () => [
      {
        nombre: "tipo_tramite_id",
        etiqueta: "Tipo de trámite",
        tipo: "select",
        opciones: tiposTramite,
        requerido: true,
      },
      {
        nombre: "requisito_catalogo_id",
        etiqueta: "Requisito",
        tipo: "select",
        opciones: requisitos,
        requerido: true,
      },
      { nombre: "orden", etiqueta: "Orden", tipo: "number", requerido: true, min: 1, step: 1 },
      { nombre: "obligatorio", etiqueta: "Obligatorio", tipo: "boolean" },
    ],
    [tiposTramite, requisitos],
  );

  const columnas: GridColDef<ArancelRequisito>[] = [
    {
      field: "tipo_tramite_id",
      headerName: "Tipo de trámite",
      minWidth: 220,
      flex: 1.2,
      valueGetter: (_valor, fila) => etiquetaDe(tiposTramite, fila.tipo_tramite_id),
    },
    {
      field: "requisito_catalogo_id",
      headerName: "Requisito",
      minWidth: 260,
      flex: 1.4,
      valueGetter: (_valor, fila) => etiquetaDe(requisitos, fila.requisito_catalogo_id),
    },
    { field: "orden", headerName: "Orden", minWidth: 90, flex: 0.4 },
    {
      field: "obligatorio",
      headerName: "Obligatorio",
      minWidth: 120,
      flex: 0.5,
      valueGetter: (_valor, fila) => (fila.obligatorio ? "Sí" : "No"),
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
    <TablaRecurso<ArancelRequisito>
      cargar={listarArancelesRequisitoAction}
      esquema={arancelRequisitoSchema}
      columnas={columnas}
      campos={campos}
      valoresIniciales={(fila) => ({
        tipo_tramite_id: fila?.tipo_tramite_id ?? "",
        requisito_catalogo_id: fila?.requisito_catalogo_id ?? "",
        orden: fila ? String(fila.orden) : "1",
        obligatorio: fila?.obligatorio ?? true,
      })}
      crear={crearArancelRequisitoAction}
      actualizar={actualizarArancelRequisitoAction}
      cambiarEstado={cambiarEstadoArancelRequisitoAction}
      permisos={{
        crear: PERMISOS.arancelRequisitoGestionar,
        editar: PERMISOS.arancelRequisitoGestionar,
        estado: PERMISOS.arancelRequisitoGestionar,
      }}
      etiquetaCrear="Asociar requisito"
      etiquetaEntidad="requisito del trámite"
      searchPlaceholder="Buscar requisito…"
    />
  );
}
