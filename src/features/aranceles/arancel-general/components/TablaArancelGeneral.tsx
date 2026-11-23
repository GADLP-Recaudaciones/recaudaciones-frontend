"use client";

import { arancelGeneralSchema } from "../schemas/arancel-general.schema";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { GridColDef } from "@mui/x-data-grid";

import type { CampoFormulario } from "@/features/shared/crud/tipos";

import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";

import type { ArancelGeneral } from "../tipos";

import {
  actualizarArancelGeneralAction,
  cambiarEstadoArancelGeneralAction,
  crearArancelGeneralAction,
  listarArancelesGeneralesAction,
} from "../acciones";
import { Box, MenuItem, TextField } from "@mui/material";
import { TablaRecursoArancel } from "../../comun/components/TablaRecursoArancel";

export function TablaArancelGeneral() {
  const router = useRouter();
  const [filtroEstado, setFiltroEstado] = useState("TODOS");
  const campos = useMemo<CampoFormulario[]>(
    () => [
      {
        nombre: "codigo",
        etiqueta: "Código",
        requerido: true,
        maxLength: 150,
        soloNumeros: true,
      },
      {
        nombre: "nombre",
        etiqueta: "Nombre",
        requerido: true,
        maxLength: 150,
      },
      {
        nombre: "descripcion",
        etiqueta: "Descripción",
        tipo: "multiline",
        maxLength: 2000,
      },
    ],
    [],
  );

  const columnas = useMemo<GridColDef<ArancelGeneral>[]>(
    () => [
      {
        field: "codigo",
        headerName: "Código",
        minWidth: 130,
        flex: 0.5,
      },
      {
        field: "nombre",
        headerName: "Nombre",
        minWidth: 260,
        flex: 1,
      },
      {
        field: "descripcion",
        headerName: "Descripción",
        minWidth: 300,
        flex: 1.5,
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
    ],
    [],
  );

  return (
    <TablaRecursoArancel<ArancelGeneral>
      cargar={listarArancelesGeneralesAction}
      esquema={arancelGeneralSchema}
      columnas={columnas}
      filtrosDinamicos={(_parametros, actualizarFiltro) => (
        <TextField
          select
          size="small"
          label="Estado"
          value={filtroEstado}
          onChange={(evento) => {
            const valor = evento.target.value;
            setFiltroEstado(valor);

            actualizarFiltro("status", valor === "TODOS" ? undefined : valor);
          }}
          sx={{ minWidth: 160 }}
        >
          <MenuItem value="TODOS">Todos</MenuItem>
          <MenuItem value="ACTIVO">Activos</MenuItem>
          <MenuItem value="INACTIVO">Inactivos</MenuItem>
        </TextField>
      )}
      campos={campos}
      valoresIniciales={(fila) => ({
        nombre: fila?.nombre ?? "",
        descripcion: fila?.descripcion ?? "",
        codigo: fila?.codigo ?? "",
      })}
      crear={crearArancelGeneralAction}
      actualizar={actualizarArancelGeneralAction}
      cambiarEstado={cambiarEstadoArancelGeneralAction}
      permisos={{
        crear: PERMISOS.arancelGeneralGestionar,
        editar: PERMISOS.arancelGeneralGestionar,
        estado: PERMISOS.arancelGeneralGestionar,
      }}
      etiquetaCrear="Nuevo arancel general"
      etiquetaEntidad="arancel general"
      searchPlaceholder="Buscar por nombre o descripción..."
      mostrarRefrescar
      ocultarEditar={(fila) => fila.estado === "INACTIVO"}
      erroresServidorComoToast
      onVer={(fila) => {
        router.push(`${RUTAS.arancelGeneral}/${fila.id}`);
      }}
    />
  );
}
