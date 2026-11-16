"use client";

import { ufvSchema } from "../schemas/ufv.schema";
/**
 * Módulo: Catálogos
 * Archivo: TablaUfv.tsx
 *
 * Listado, formulario y sincronización de valores UFV.
 */

import { Button, Stack } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";
import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import type { CampoFormulario } from "@/features/shared/crud/tipos";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { formatearFecha } from "@/features/seguridad/comun/utilidades";
import type { Ufv } from "../tipos";
import {
  actualizarUfvAction,
  cambiarEstadoUfvAction,
  crearUfvAction,
  listarUfvAction,
  sincronizarUfvAction,
} from "../acciones";
import { useToast } from "@/common/components/ToastProvider";

export function TablaUfv() {
  const toast = useToast();

  const columnas: GridColDef<Ufv>[] = [
    {
      field: "fecha",
      headerName: "Fecha",
      minWidth: 140,
      flex: 0.7,
      valueGetter: (_valor, fila) => formatearFecha(fila.fecha),
    },
    { field: "valor", headerName: "Valor", minWidth: 140, flex: 0.6 },
    {
      field: "estado",
      headerName: "Estado",
      minWidth: 110,
      flex: 0.5,
      sortable: false,
      renderCell: (parametros) => <EtiquetaEstado estado={parametros.row.estado} />,
    },
  ];

  const campos: CampoFormulario[] = [
    { nombre: "fecha", etiqueta: "Fecha", tipo: "date", requerido: true },
    {
      nombre: "valor",
      etiqueta: "Valor UFV",
      tipo: "number",
      requerido: true,
      step: 0.000001,
      min: 0,
    },
  ];

  const sincronizar = async () => {
    const resultado = await sincronizarUfvAction();
    if (resultado.ok) {
      toast.success(resultado.mensaje);
      window.location.reload();
    } else {
      toast.error(resultado.mensaje);
    }
  };

  return (
    <TablaRecurso<Ufv>
      cargar={listarUfvAction}
      esquema={ufvSchema}
      columnas={columnas}
      campos={campos}
      valoresIniciales={(fila) => ({
        fecha: fila?.fecha?.slice(0, 10) ?? "",
        valor: fila?.valor ?? "",
      })}
      crear={crearUfvAction}
      actualizar={actualizarUfvAction}
      cambiarEstado={cambiarEstadoUfvAction}
      permisos={{
        crear: PERMISOS.ufvGestionar,
        editar: PERMISOS.ufvGestionar,
        estado: PERMISOS.ufvGestionar,
      }}
      etiquetaCrear="Nueva UFV"
      etiquetaEntidad="UFV"
      searchPlaceholder="Buscar por fecha…"
      extraToolbar={
        <Stack direction="row" sx={{ gap: 1 }}>
          <Button variant="outlined" onClick={sincronizar}>
            Sincronizar desde API
          </Button>
        </Stack>
      }
    />
  );
}
