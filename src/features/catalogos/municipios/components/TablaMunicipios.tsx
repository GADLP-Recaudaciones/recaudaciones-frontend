"use client";

import { useCallback, useEffect, useState } from "react";
import { Alert, Autocomplete, Box, MenuItem, TextField, Typography } from "@mui/material";
import type { GridColDef, GridActionsCellItemProps } from "@mui/x-data-grid";
import { GridActionsCellItem } from "@mui/x-data-grid";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import { DataTable } from "@/common/components/DataTable";
import { ConfirmDialog } from "@/common/components/ConfirmDialog";
import { useToast } from "@/common/components/ToastProvider";
import { AccionConTooltip } from "@/features/shared/crud/AccionConTooltip";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { SelectorEstado } from "@/features/seguridad/comun/components/SelectorEstado";
import type { ParametrosListado, FiltroEstado } from "@/features/seguridad/comun/tipos";
import type { Municipio, ProvinciaMunicipioOpcion } from "../tipos";
import { DialogoMunicipio, type ValoresMunicipio } from "./DialogoMunicipio";
import { MapaMunicipioDialog } from "./MapaMunicipioDialog";
import {
  actualizarMunicipioAction,
  cambiarEstadoMunicipioAction,
  crearMunicipioAction,
  listarMunicipiosAction,
} from "../acciones";

function formatoFecha(valor: string | Date | null) {
  return valor ? new Date(valor).toLocaleString("es-BO") : "—";
}

export function TablaMunicipios({
  provincias,
}: {
  provincias: ProvinciaMunicipioOpcion[];
}) {
  const toast = useToast();
  const [filas, setFilas] = useState<Municipio[]>([]);
  const [cargando, setCargando] = useState(false);
  const [errorListado, setErrorListado] = useState<string | null>(null);
  const [parametros, setParametros] = useState<ParametrosListado>({
    page: 1,
    limit: 10,
    sortBy: "createdAt",
    sortOrder: "DESC",
    status: "TODOS",
  });
  const [paginacion, setPaginacion] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const [dialogo, setDialogo] = useState<{ abierto: boolean; fila: Municipio | null }>({
    abierto: false,
    fila: null,
  });
  const [guardando, setGuardando] = useState(false);
  const [errorDialogo, setErrorDialogo] = useState<string | null>(null);
  const [porCambiarEstado, setPorCambiarEstado] = useState<Municipio | null>(null);
  const [municipioEnMapa, setMunicipioEnMapa] = useState<Municipio | null>(null);

  const cargar = useCallback(async (params: ParametrosListado) => {
    setCargando(true);
    const resultado = await listarMunicipiosAction(params);
    setCargando(false);
    if (resultado.ok) {
      setFilas(resultado.pagina.items);
      setPaginacion(resultado.pagina.pagination);
      setErrorListado(null);
    } else {
      setErrorListado(resultado.mensaje);
    }
  }, []);

  // Resetear filtros al entrar al listado
  useEffect(() => {
    setParametros({
      page: 1,
      limit: 10,
      sortBy: "createdAt",
      sortOrder: "DESC",
      status: "TODOS",
    });
  }, []);

  useEffect(() => {
    void cargar(parametros);
  }, [cargar, parametros]);

  const columnas: GridColDef<Municipio>[] = [
    { field: "codigo_municipio", headerName: "Código", minWidth: 115, flex: 0.55 },
    { field: "nombre", headerName: "Municipio", minWidth: 190, flex: 1 },
    { field: "provincia_nombre", headerName: "Provincia", minWidth: 160, flex: 0.9 },
    { field: "departamento_nombre", headerName: "Departamento", minWidth: 160, flex: 0.9 },
    {
      field: "coordenadas",
      headerName: "Coordenadas",
      minWidth: 175,
      sortable: false,
      valueGetter: (_v, row) =>
        row.coordenadas ? `${row.coordenadas.lat}, ${row.coordenadas.lng}` : "—",
    },
    {
      field: "estado",
      headerName: "Estado",
      minWidth: 105,
      sortable: false,
      renderCell: (p) => <EtiquetaEstado estado={p.row.estado} />,
    },
    {
      field: "_user_created",
      headerName: "Creado por",
      minWidth: 145,
      sortable: false,
      valueFormatter: (v) => v || "—",
    },
    {
      field: "_created_at",
      headerName: "Fecha de creación",
      minWidth: 175,
      sortable: false,
      valueFormatter: formatoFecha,
    },
    {
      field: "_user_update",
      headerName: "Actualizado por",
      minWidth: 145,
      sortable: false,
      valueFormatter: (v) => v || "—",
    },
    {
      field: "_updated_at",
      headerName: "Última actualización",
      minWidth: 190,
      sortable: false,
      valueFormatter: formatoFecha,
    },
    {
      field: "acciones",
      type: "actions",
      headerName: "Acciones",
      width: 140,
      sortable: false,
      getActions: (params) => {
        const acciones: React.ReactElement<GridActionsCellItemProps>[] = [];
        if (params.row.estado === "ACTIVO") {
          acciones.push(
            <GridActionsCellItem
              key="editar"
              icon={<AccionConTooltip titulo="Editar municipio" icono={<EditOutlinedIcon />} />}
              label="Editar"
              onClick={() => {
                setErrorDialogo(null);
                setDialogo({ abierto: true, fila: params.row });
              }}
            />,
          );
        }
        acciones.push(
          <GridActionsCellItem
            key="estado"
            icon={
              <AccionConTooltip
                titulo={params.row.estado === "ACTIVO" ? "Desactivar" : "Activar"}
                icono={
                  params.row.estado === "ACTIVO" ? (
                    <BlockOutlinedIcon />
                  ) : (
                    <CheckCircleOutlineOutlinedIcon />
                  )
                }
              />
            }
            label={params.row.estado === "ACTIVO" ? "Desactivar" : "Activar"}
            onClick={() => setPorCambiarEstado(params.row)}
          />,
        );
        if (params.row.coordenadas) {
          acciones.push(
            <GridActionsCellItem
              key="mapa"
              icon={<AccionConTooltip titulo="Ver ubicación" icono={<LocationOnOutlinedIcon />} />}
              label="Ver mapa"
              onClick={() => setMunicipioEnMapa(params.row)}
            />,
          );
        }
        return acciones;
      },
    },
  ];

  const guardar = async (valores: ValoresMunicipio) => {
    setGuardando(true);
    setErrorDialogo(null);
    const datos = {
      codigo_municipio: valores.codigo_municipio,
      provincia_id: valores.provincia_id,
      nombre: valores.nombre,
      coordenadas:
        valores.lat !== null && valores.lng !== null
          ? { lat: String(valores.lat), lng: String(valores.lng) }
          : null,
    };
    const resultado = dialogo.fila
      ? await actualizarMunicipioAction(dialogo.fila.id, datos)
      : await crearMunicipioAction(datos);
    setGuardando(false);
    if (resultado.ok) {
      toast.success(resultado.mensaje);
      setDialogo({ abierto: false, fila: null });
      void cargar(parametros);
    } else {
      setErrorDialogo(resultado.mensaje);
    }
  };

  const confirmarEstado = async () => {
    if (!porCambiarEstado) return;
    const resultado = await cambiarEstadoMunicipioAction(porCambiarEstado.id);
    if (resultado.ok) {
      toast.success(resultado.mensaje);
      setPorCambiarEstado(null);
      void cargar(parametros);
    } else {
      toast.error(resultado.mensaje);
    }
  };

  return (
    <>
      {errorListado ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errorListado}
        </Alert>
      ) : null}
      <DataTable<Municipio>
        rows={filas}
        columns={columnas}
        loading={cargando}
        meta={paginacion}
        search={parametros.search ?? ""}
        onSearchChange={(v) => setParametros((p) => ({ ...p, page: 1, search: v }))}
        searchPlaceholder="Buscar por código, municipio o provincia…"
        onPaginationChange={(m) =>
          setParametros((p) => ({ ...p, page: m.page + 1, limit: m.pageSize }))
        }
        onSortChange={(m) =>
          setParametros((p) => ({
            ...p,
            sortBy: m[0]?.field,
            sortOrder: m[0]?.sort === "asc" ? "ASC" : "DESC",
          }))
        }
        onRefresh={() => {
          setParametros({
            page: 1,
            limit: 10,
            sortBy: "createdAt",
            sortOrder: "DESC",
            status: "TODOS",
            search: "",
          });
        }}
        onCreate={() => {
          setErrorDialogo(null);
          setDialogo({ abierto: true, fila: null });
        }}
        createLabel="Nuevo municipio"
        extraToolbar={
          <>
            <Autocomplete
              size="small"
              options={provincias}
              value={
                provincias.find(
                  (p) => p.id === parametros.provincia_id,
                ) ?? null
              }
              getOptionLabel={(p) =>
                `${p.codigo_provincia} · ${p.nombre} · ${p.departamento_nombre}`
              }
              isOptionEqualToValue={(a, b) => a.id === b.id}
              onChange={(_, provincia) =>
                setParametros((p) => ({
                  ...p,
                  page: 1,
                  provincia_id: provincia?.id,
                }))
              }
              renderOption={(props, provincia) => {
                const { key, ...opcionProps } = props;
                return (
                  <Box
                    component="li"
                    key={key}
                    {...opcionProps}
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-start",
                      justifyContent: "flex-start",
                      textAlign: "left",
                      width: "100%",
                      gap: 0.25,
                      py: 1,
                      px: 1.5,
                      "& .MuiTypography-root": { textAlign: "left" },
                    }}
                  >
                    <Typography
                      sx={{
                        fontWeight: 800,
                        fontSize: 16,
                        color: "primary.main",
                        lineHeight: 1.3,
                        textAlign: "left",
                        width: "100%",
                      }}
                    >
                      {provincia.codigo_provincia}
                    </Typography>
                    <Typography
                      color="text.primary"
                      sx={{
                        fontSize: 15,
                        lineHeight: 1.35,
                        textAlign: "left",
                        width: "100%",
                      }}
                    >
                      {provincia.nombre}
                    </Typography>
                  </Box>
                );
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  size="small"
                  label="Provincia"
                  placeholder="Buscar provincia…"
                />
              )}
              noOptionsText="No se encontraron provincias"
              sx={{ minWidth: 240 }}
            />
            <SelectorEstado
              valor={String(parametros.status ?? "TODOS")}
              onChange={(v) =>
                setParametros((p) => ({
                  ...p,
                  page: 1,
                  status: v as FiltroEstado,
                }))
              }
            />
          </>
        }
      />

      <DialogoMunicipio
        abierto={dialogo.abierto}
        fila={dialogo.fila}
        provincias={provincias}
        guardando={guardando}
        error={errorDialogo}
        onCerrar={() => {
          if (!guardando) setDialogo({ abierto: false, fila: null });
        }}
        onGuardar={guardar}
      />

      <ConfirmDialog
        open={porCambiarEstado !== null}
        title={porCambiarEstado?.estado === "ACTIVO" ? "Desactivar municipio" : "Activar municipio"}
        message={`¿Confirmas ${porCambiarEstado?.estado === "ACTIVO" ? "desactivar" : "activar"} este registro?`}
        confirmLabel={porCambiarEstado?.estado === "ACTIVO" ? "Desactivar" : "Activar"}
        confirmColor={porCambiarEstado?.estado === "ACTIVO" ? "error" : "success"}
        loading={false}
        onCancel={() => setPorCambiarEstado(null)}
        onConfirm={confirmarEstado}
      />

      <MapaMunicipioDialog
        municipio={municipioEnMapa}
        onClose={() => setMunicipioEnMapa(null)}
      />
    </>
  );
}