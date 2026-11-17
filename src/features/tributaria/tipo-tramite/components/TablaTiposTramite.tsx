"use client";

import { useMemo, useState } from "react";
import { Alert } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";
import { GridActionsCellItem } from "@mui/x-data-grid";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import { DataTable } from "@/common/components/DataTable";
import { ConfirmDialog } from "@/common/components/ConfirmDialog";
import { useToast } from "@/common/components/ToastProvider";
import { useSession } from "@/features/seguridad/auth/components/SessionProvider";
import { useListadoSeguridad } from "@/features/seguridad/comun/hooks/useListadoSeguridad";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import type {
  ParametrosListado,
  ResultadoAccion,
  ResultadoListado,
} from "@/features/seguridad/comun/tipos";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { TipoTramiteForm } from "./TipoTramiteForm";
import type { TipoTramiteTributario } from "../tipos";
import {
  actualizarTipoTramiteAction,
  cambiarEstadoTipoTramiteAction,
  crearTipoTramiteAction,
  listarTiposTramiteAction,
} from "../acciones";

export function TablaTiposTramite() {
  const { puede } = useSession();
  const toast = useToast();
  const listado = useListadoSeguridad<TipoTramiteTributario>(
    listarTiposTramiteAction as (
      p: ParametrosListado,
    ) => Promise<ResultadoListado<TipoTramiteTributario>>,
    { limit: 10, sortBy: "createdAt", sortOrder: "DESC" },
  );

  const [form, setForm] = useState<{
    abierto: boolean;
    fila: TipoTramiteTributario | null;
  }>({ abierto: false, fila: null });
  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState<string | null>(null);
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});
  const [porCambiar, setPorCambiar] = useState<TipoTramiteTributario | null>(
    null,
  );
  const [cambiando, setCambiando] = useState(false);

  const columnas = useMemo<GridColDef<TipoTramiteTributario>[]>(
    () => [
      { field: "codigo", headerName: "Código", minWidth: 140 },
      { field: "nombre", headerName: "Nombre", minWidth: 260, flex: 1.5 },
      {
        field: "ocurrencia",
        headerName: "Ocurrencia",
        minWidth: 110,
        type: "boolean",
      },
      { field: "descripcion", headerName: "Descripción", minWidth: 220, flex: 1 },
      {
        field: "estado",
        headerName: "Estado",
        minWidth: 100,
        sortable: false,
        renderCell: (p) => <EtiquetaEstado estado={p.row.estado} />,
      },
      {
        field: "acciones",
        type: "actions",
        headerName: "Acciones",
        width: 100,
        sortable: false,
        filterable: false,
        getActions: (p) => {
          const acciones = [];
          if (puede(PERMISOS.tipoTramiteTributarioEditar)) {
            acciones.push(
              <GridActionsCellItem
                key="editar"
                icon={<EditOutlinedIcon />}
                label="Editar"
                onClick={() => {
                  setErrorFormulario(null);
                  setErroresCampo({});
                  setForm({ abierto: true, fila: p.row });
                }}
              />,
            );
          }
          if (puede(PERMISOS.tipoTramiteTributarioEstado)) {
            acciones.push(
              <GridActionsCellItem
                key="estado"
                icon={
                  p.row.estado === "ACTIVO" ? (
                    <BlockOutlinedIcon />
                  ) : (
                    <CheckCircleOutlineOutlinedIcon />
                  )
                }
                label={p.row.estado === "ACTIVO" ? "Desactivar" : "Activar"}
                onClick={() => setPorCambiar(p.row)}
              />,
            );
          }
          return acciones;
        },
      },
    ],
    [puede],
  );

  const guardar = async (valores: Record<string, string | boolean>) => {
    setGuardando(true);
    setErrorFormulario(null);
    const r: ResultadoAccion = form.fila
      ? await actualizarTipoTramiteAction(form.fila.id, valores)
      : await crearTipoTramiteAction(valores);
    setGuardando(false);
    if (r.ok) {
      toast.success(r.mensaje);
      setErroresCampo({});
      setForm({ abierto: false, fila: null });
      listado.recargar();
    } else {
      setErrorFormulario(r.mensaje);
      setErroresCampo(r.errores ?? {});
    }
  };

  const confirmarEstado = async () => {
    if (!porCambiar) return;
    setCambiando(true);
    const r = await cambiarEstadoTipoTramiteAction(porCambiar.id);
    setCambiando(false);
    if (r.ok) {
      toast.success(r.mensaje);
      setPorCambiar(null);
      listado.recargar();
    } else {
      toast.error(r.mensaje);
    }
  };

  return (
    <>
      {listado.error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {listado.error}
        </Alert>
      ) : null}

      <DataTable<TipoTramiteTributario>
        rows={listado.filas}
        columns={columnas}
        loading={listado.cargando}
        meta={listado.paginacion}
        search={listado.busqueda}
        onSearchChange={listado.setBusqueda}
        searchPlaceholder="Buscar por código o nombre…"
        onPaginationChange={listado.cambiarPagina}
        onSortChange={(m) =>
          listado.cambiarOrden(
            m[0]?.field,
            m[0]?.sort === "asc" ? "ASC" : "DESC",
          )
        }
        onCreate={
          puede(PERMISOS.tipoTramiteTributarioCrear)
            ? () => {
                setErrorFormulario(null);
                setErroresCampo({});
                setForm({ abierto: true, fila: null });
              }
            : undefined
        }
        createLabel="Nuevo tipo de trámite"
      />

      <TipoTramiteForm
        abierto={form.abierto}
        fila={form.fila}
        guardando={guardando}
        error={errorFormulario}
        erroresServidor={erroresCampo}
        onCerrar={() => {
          if (!guardando) setForm({ abierto: false, fila: null });
        }}
        onGuardar={guardar}
      />

      <ConfirmDialog
        open={porCambiar !== null}
        title={
          porCambiar?.estado === "ACTIVO"
            ? "Desactivar tipo de trámite"
            : "Activar tipo de trámite"
        }
        message={
          porCambiar
            ? `¿Confirmas ${
                porCambiar.estado === "ACTIVO" ? "desactivar" : "activar"
              } este tipo de trámite?`
            : ""
        }
        confirmLabel={porCambiar?.estado === "ACTIVO" ? "Desactivar" : "Activar"}
        confirmColor={porCambiar?.estado === "ACTIVO" ? "error" : "success"}
        loading={cambiando}
        onCancel={() => setPorCambiar(null)}
        onConfirm={confirmarEstado}
      />
    </>
  );
}