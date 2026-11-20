"use client";

import { arancelGeneralSchema } from "../schemas/arancel-general.schema";
/**
 * Módulo: Aranceles
 * Archivo: TablaArancelesGenerales.tsx
 *
 * Listado y formulario de aranceles generales.
 */

import { useMemo } from "react";
import type { GridColDef } from "@mui/x-data-grid";
import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import type { CampoFormulario } from "@/features/shared/crud/tipos";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import type { OpcionSelect } from "@/features/shared/crud/tipos";
import { etiquetaOpcion } from "@/features/shared/utils/opciones";
import type { ArancelGeneral } from "../tipos";
import {
  actualizarArancelGeneralAction,
  cambiarEstadoArancelGeneralAction,
  crearArancelGeneralAction,
  listarArancelesGeneralesAction,
} from "../acciones";
import { useArancelOpciones } from "../../comun/components/ArancelOpciones";

function etiquetaDe(opciones: OpcionSelect[], id: string | null): string {
  return etiquetaOpcion(opciones, id);
}

export function TablaArancelesGenerales() {
  const { unidadesOrganizacionales, cuentas } = useArancelOpciones();

  const campos = useMemo<CampoFormulario[]>(
    () => [
      {
        nombre: "unidad_organizacional_id",
        etiqueta: "Unidad organizacional",
        tipo: "select",
        opciones: unidadesOrganizacionales,
        requerido: true,
      },
      { nombre: "nro_arancel_gral", etiqueta: "N° arancel", requerido: true, maxLength: 15 },
      { nombre: "descripcion", etiqueta: "Descripción", tipo: "multiline", requerido: true, maxLength: 200 },
      {
        nombre: "cuenta_destino_id",
        etiqueta: "Cuenta destino",
        tipo: "select",
        opciones: cuentas,
      },
    ],
    [unidadesOrganizacionales, cuentas],
  );

  const columnas: GridColDef<ArancelGeneral>[] = [
    { field: "nro_arancel_gral", headerName: "N° arancel", minWidth: 130, flex: 0.5 },
    { field: "descripcion", headerName: "Descripción", minWidth: 280, flex: 1.5 },
    {
      field: "unidad_organizacional_id",
      headerName: "Unidad organizacional",
      minWidth: 220,
      flex: 1,
      valueGetter: (_valor, fila) => etiquetaDe(unidadesOrganizacionales, fila.unidad_organizacional_id),
    },
    {
      field: "cuenta_destino_id",
      headerName: "Cuenta destino",
      minWidth: 220,
      flex: 1,
      valueGetter: (_valor, fila) => etiquetaDe(cuentas, fila.cuenta_destino_id),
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
    <TablaRecurso<ArancelGeneral>
      cargar={listarArancelesGeneralesAction}
      esquema={arancelGeneralSchema}
      columnas={columnas}
      campos={campos}
      valoresIniciales={(fila) => ({
        unidad_organizacional_id: fila?.unidad_organizacional_id ?? "",
        nro_arancel_gral: fila?.nro_arancel_gral ?? "",
        descripcion: fila?.descripcion ?? "",
        cuenta_destino_id: fila?.cuenta_destino_id ?? "",
      })}
      crear={crearArancelGeneralAction}
      actualizar={actualizarArancelGeneralAction}
      cambiarEstado={cambiarEstadoArancelGeneralAction}
      permisos={{
        crear: PERMISOS.arancelGeneralGestionar,
        editar: PERMISOS.arancelGeneralGestionar,
        estado: PERMISOS.arancelGeneralGestionar,
      }}
      etiquetaCrear="Nuevo arancel"
      etiquetaEntidad="arancel"
      searchPlaceholder="Buscar por número o descripción…"
    />
  );
}
