"use client";

import { useEffect, useMemo, useState } from "react";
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
import { MuebleForm } from "./MuebleForm";
import type { Mueble } from "../tipos";
import {
  actualizarMuebleAction,
  cambiarEstadoMuebleAction,
  crearMuebleAction,
  listarMueblesAction,
} from "../acciones";

const TIPOS_BIEN = [
  "VEHICULO",
  "MAQUINARIA",
  "EQUIPO",
  "ELECTRODOMESTICO",
  "MOBILIARIO",
  "OTRO",
];

export function TablaMuebles() {
  const { puede } = useSession();
  const toast = useToast();
  const listado = useListadoSeguridad<Mueble>(
    listarMueblesAction as (
      p: ParametrosListado,
    ) => Promise<ResultadoListado<Mueble>>,
    { limit: 10, sortBy: "createdAt", sortOrder: "DESC" },
  );

  const [form, setForm] = useState<{ abierto: boolean; fila: Mueble | null }>({
    abierto: false,
    fila: null,
  });
  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState<string | null>(null);
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});
  const [porCambiar, setPorCambiar] = useState<Mueble | null>(null);
  const [cambiando, setCambiando] = useState(false);
  const [filtroTipoBien, setFiltroTipoBien] = useState("");

  // Resetear filtros al entrar al listado (limpiar buscador)
  useEffect(() => {
    listado.limpiarFiltrosYRecargar();
    setFiltroTipoBien("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const columnas = useMemo<GridColDef<Mueble>[]>(
    () => [
      { field: "numero_mueble", headerName: "N.º de mueble", minWidth: 140 },
      { field: "tipo_bien", headerName: "Tipo", minWidth: 130 },
      { field: "descripcion", headerName: "Descripción", minWidth: 220, flex: 1.5 },
      { field: "marca", headerName: "Marca", minWidth: 100 },
      { field: "modelo", headerName: "Modelo", minWidth: 100 },
      { field: "placa", headerName: "Placa", minWidth: 100 },
      { field: "procedencia", headerName: "Procedencia", minWidth: 130 },
      { field: "material_construccion", headerName: "Material", minWidth: 130 },
      { field: "anio", headerName: "Año", minWidth: 80, type: "number" },
      { field: "valor", headerName: "Valor (Bs.)", minWidth: 120, type: "number" },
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
          if (puede(PERMISOS.muebleEditar)) {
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
          if (puede(PERMISOS.muebleEstado)) {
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

  const filtroTipoBienUI = (
    <TextField
      select
      size="small"
      label="Tipo de bien"
      value={filtroTipoBien}
      onChange={(e) => {
        const v = e.target.value;
        setFiltroTipoBien(v);
        listado.actualizarFiltro("tipo_bien", v || undefined);
      }}
      sx={{ minWidth: 160 }}
    >
      <MenuItem value="">
        <em>Todos</em>
      </MenuItem>
      {TIPOS_BIEN.map((t) => (
        <MenuItem key={t} value={t}>
          {t}
        </MenuItem>
      ))}
    </TextField>
  );

  const guardar = async (valores: Record<string, string | boolean>) => {
    setGuardando(true);
    setErrorFormulario(null);
    const r: ResultadoAccion = form.fila
      ? await actualizarMuebleAction(form.fila.id, valores)
      : await crearMuebleAction(valores);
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
    const r = await cambiarEstadoMuebleAction(porCambiar.id);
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

      <DataTable<Mueble>
        rows={listado.filas}
        columns={columnas}
        loading={listado.cargando}
        meta={listado.paginacion}
        search={listado.busqueda}
        onSearchChange={listado.setBusqueda}
        searchPlaceholder="Buscar por descripción, placa o matrícula…"
        onPaginationChange={listado.cambiarPagina}
        onSortChange={(m) =>
          listado.cambiarOrden(
            m[0]?.field,
            m[0]?.sort === "asc" ? "ASC" : "DESC",
          )
        }
        onRefresh={listado.limpiarFiltrosYRecargar}
        onCreate={
          puede(PERMISOS.muebleCrear)
            ? () => {
                setErrorFormulario(null);
                setErroresCampo({});
                setForm({ abierto: true, fila: null });
              }
            : undefined
        }
        createLabel="Nuevo mueble"
        extraToolbar={filtroTipoBienUI}
      />

      <MuebleForm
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
            ? "Desactivar mueble"
            : "Activar mueble"
        }
        message={
          porCambiar
            ? `¿Confirmas ${
                porCambiar.estado === "ACTIVO" ? "desactivar" : "activar"
              } este mueble?`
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