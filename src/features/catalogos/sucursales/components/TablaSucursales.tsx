"use client";

import { useMemo, useState } from "react";
import type { GridColDef } from "@mui/x-data-grid";
import { GridActionsCellItem } from "@mui/x-data-grid";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";

import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import { AccionConTooltip } from "@/features/shared/crud/AccionConTooltip";
import type { CampoFormulario } from "@/features/shared/crud/tipos";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { SelectorEstado } from "@/features/seguridad/comun/components/SelectorEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";

import { sucursalSchema } from "../schemas/sucursal.schema";
import type { Sucursal } from "../tipos";
import {
  actualizarSucursalAction,
  cambiarEstadoSucursalAction,
  crearSucursalAction,
  listarSucursalesAction,
} from "../acciones";
import { DialogoUsuariosSucursal } from "./DialogoUsuariosSucursal";
import { useSession } from "@/features/seguridad/auth/components/SessionProvider";
/**
 * Módulo: Catálogos / Sucursal
 * Archivo: TablaSucursales.tsx
 *
 * Listado y formulario de sucursales del catálogo.
 */

const CAMPOS_SUCURSAL: CampoFormulario[] = [
  {
    nombre: "nombre",
    etiqueta: "Nombre",
    requerido: true,
    maxLength: 100,
    ancho: 12,
    mayusculas: true,
    ayuda: "Ej.: CENTRAL - LA PAZ, EL ALTO.",
  },
  {
    nombre: "descripcion",
    etiqueta: "Descripción",
    tipo: "multiline",
    maxLength: 500,
    ancho: 12,
  },
  {
    nombre: "direccion",
    etiqueta: "Dirección",
    maxLength: 250,
    ancho: 12,
  },
];

function formatearFecha(valor: unknown): string {
  return valor ? new Date(valor as string).toLocaleString("es-BO") : "—";
}

export function TablaSucursales() {
  const { puede } = useSession();
  const [sucursalUsuarios, setSucursalUsuarios] = useState<Sucursal | null>(
    null,
  );

  const columnas = useMemo<GridColDef<Sucursal>[]>(
    () => [
      { field: "nombre", headerName: "Nombre", minWidth: 220, flex: 1.2 },
      {
        field: "descripcion",
        headerName: "Descripción",
        minWidth: 260,
        flex: 1.4,
        valueFormatter: (value) => value || "—",
      },
      {
        field: "direccion",
        headerName: "Dirección",
        minWidth: 220,
        flex: 1,
        valueFormatter: (value) => value || "—",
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
        field: "_user_update",
        headerName: "Actualizado por",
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
        valueFormatter: formatearFecha,
      },
      {
        field: "_updated_at",
        headerName: "Última actualización",
        minWidth: 200,
        flex: 1,
        sortable: false,
        valueFormatter: formatearFecha,
      },
    ],
    [],
  );

  return (
    <>
      <TablaRecurso<Sucursal>
        cargar={listarSucursalesAction}
        esquema={sucursalSchema}
        columnas={columnas}
        campos={CAMPOS_SUCURSAL}
        valoresIniciales={(fila) => ({
          nombre: fila?.nombre ?? "",
          descripcion: fila?.descripcion ?? "",
          direccion: fila?.direccion ?? "",
        })}
        crear={crearSucursalAction}
        actualizar={actualizarSucursalAction}
        cambiarEstado={cambiarEstadoSucursalAction}
        permisos={{
          crear: PERMISOS.sucursalCrear,
          editar: PERMISOS.sucursalEditar,
          activar: PERMISOS.sucursalActivar,
          desactivar: PERMISOS.sucursalEliminar,
        }}
        etiquetaCrear="Nueva sucursal"
        etiquetaEntidad="sucursal"
        searchPlaceholder="Buscar sucursal por nombre, descripción o dirección…"
        mostrarRefrescar
        erroresServidorComoToast
        filtrosDinamicos={(parametros, actualizarFiltro) => (
          <SelectorEstado
            valor={String(parametros.status ?? "TODOS")}
            onChange={(valor) => actualizarFiltro("status", valor)}
          />
        )}
        accionesExtra={(fila) =>
          puede(PERMISOS.sucursalUsuariosVer)
            ? [
                <GridActionsCellItem
                  key="ver-usuarios"
                  icon={
                    <AccionConTooltip
                      titulo="Ver funcionarios asignados a esta sucursal"
                      icono={<PeopleAltOutlinedIcon />}
                    />
                  }
                  label="Ver usuarios de la sucursal"
                  onClick={() => setSucursalUsuarios(fila)}
                />,
              ]
            : []
        }
      />

      <DialogoUsuariosSucursal
        sucursal={sucursalUsuarios}
        abierto={sucursalUsuarios !== null}
        onCerrar={() => setSucursalUsuarios(null)}
      />
    </>
  );
}
