"use client";

import { useMemo, useState } from "react";
import { Alert, MenuItem, TextField } from "@mui/material";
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
import { InmuebleForm } from "./InmuebleForm";
import type { Inmueble } from "../tipos";
import {
  actualizarInmuebleAction,
  cambiarEstadoInmuebleAction,
  crearInmuebleAction,
  listarInmueblesAction,
} from "../acciones";

const ANIO_ACTUAL = new Date().getFullYear();

export function TablaInmuebles() {
  const { puede } = useSession();
  const toast = useToast();
  const listado = useListadoSeguridad<Inmueble>(
    listarInmueblesAction as (
      p: ParametrosListado,
    ) => Promise<ResultadoListado<Inmueble>>,
    { limit: 10, sortBy: "createdAt", sortOrder: "DESC" },
  );

  const [form, setForm] = useState<{ abierto: boolean; fila: Inmueble | null }>({
    abierto: false,
    fila: null,
  });
  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState<string | null>(null);
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});
  const [porCambiar, setPorCambiar] = useState<Inmueble | null>(null);
  const [cambiando, setCambiando] = useState(false);

  // Filtro por gestión (año)
  const [filtroGestion, setFiltroGestion] = useState<string>("");

  const columnasConAcciones = useMemo<GridColDef<Inmueble>[]>(
    () => [
      { field: "numero_inmueble", headerName: "N.º de inmueble", minWidth: 140 },
      { field: "provincia_nombre", headerName: "Provincia", minWidth: 145, valueGetter: (_value, row) => row.provincia_nombre ?? "—" },
      { field: "municipio_nombre", headerName: "Municipio", minWidth: 150, valueGetter: (_value, row) => row.municipio_nombre ?? "—" },
      { field: "codigo_catastral", headerName: "Cód. catastral", minWidth: 130 },
      { field: "folio_real", headerName: "Folio real", minWidth: 120 },
      { field: "direccion", headerName: "Dirección", minWidth: 220, flex: 1.5 },
      { field: "localidad", headerName: "Localidad", minWidth: 140, flex: 1 },
      { field: "zona", headerName: "Zona", minWidth: 120 },
      { field: "tipo_inmueble", headerName: "Tipo", minWidth: 120 },
      {
        field: "superficie_total",
        headerName: "Superficie (m²)",
        minWidth: 120,
        type: "number",
      },
      {
        field: "superficie_transferida",
        headerName: "Superficie transferida (m²)",
        minWidth: 170,
        type: "number",
      },
      {
        field: "valor_catastral",
        headerName: "Valor (Bs.)",
        minWidth: 120,
        type: "number",
      },
      { field: "gestion_catastro", headerName: "Gestión", minWidth: 90, type: "number" },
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
          if (puede(PERMISOS.inmuebleEditar)) {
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
          if (puede(PERMISOS.inmuebleEstado)) {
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

  const filtroGestionUI = (
    <TextField
      select
      size="small"
      label="Gestión"
      value={filtroGestion}
      onChange={(e) => {
        const valor = e.target.value;
        setFiltroGestion(valor);
        listado.actualizarFiltro("gestion_catastro", valor || undefined);
      }}
      sx={{ minWidth: 130 }}
    >
      <MenuItem value="">
        <em>Todas</em>
      </MenuItem>
      {[ANIO_ACTUAL, ANIO_ACTUAL - 1, ANIO_ACTUAL - 2, ANIO_ACTUAL - 3].map((a) => (
        <MenuItem key={a} value={String(a)}>
          {a}
        </MenuItem>
      ))}
    </TextField>
  );

  const guardar = async (valores: Record<string, string | boolean>) => {
    setGuardando(true);
    setErrorFormulario(null);
    const r: ResultadoAccion = form.fila
      ? await actualizarInmuebleAction(form.fila.id, valores)
      : await crearInmuebleAction(valores);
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
    const r = await cambiarEstadoInmuebleAction(porCambiar.id);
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

      <DataTable<Inmueble>
        rows={listado.filas}
        columns={columnasConAcciones}
        loading={listado.cargando}
        meta={listado.paginacion}
        search={listado.busqueda}
        onSearchChange={listado.setBusqueda}
        searchPlaceholder="Buscar por dirección, código catastral o folio…"
        onPaginationChange={listado.cambiarPagina}
        onSortChange={(m) =>
          listado.cambiarOrden(
            m[0]?.field,
            m[0]?.sort === "asc" ? "ASC" : "DESC",
          )
        }
        onRefresh={() => {
          setFiltroGestion("");
          listado.limpiarFiltrosYRecargar();
        }}
        onCreate={
          puede(PERMISOS.inmuebleCrear)
            ? () => {
                setErrorFormulario(null);
                setErroresCampo({});
                setForm({ abierto: true, fila: null });
              }
            : undefined
        }
        createLabel="Nuevo inmueble"
        extraToolbar={filtroGestionUI}
      />

      <InmuebleForm
        key={form.abierto ? form.fila?.id ?? "nuevo" : "cerrado"}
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
            ? "Desactivar inmueble"
            : "Activar inmueble"
        }
        message={
          porCambiar
            ? `¿Confirmas ${
                porCambiar.estado === "ACTIVO" ? "desactivar" : "activar"
              } este inmueble?`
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
