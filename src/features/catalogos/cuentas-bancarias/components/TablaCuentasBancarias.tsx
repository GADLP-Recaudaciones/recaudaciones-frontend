"use client";

import { cuentaBancariaSchema } from "../schemas/cuenta-bancaria.schema";
/**
 * Módulo: Catálogos
 * Archivo: TablaCuentasBancarias.tsx
 *
 * Listado y formulario de cuentas bancarias con banco y unidad organizacional.
 */

import { useMemo } from "react";
import { Autocomplete, Box, TextField, Typography } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";
import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import type { CampoFormulario } from "@/features/shared/crud/tipos";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import type { OpcionSelect } from "@/features/shared/crud/tipos";
import { etiquetaOpcion } from "@/features/shared/utils/opciones";
import type { CuentaBancaria } from "../tipos";
import {
  actualizarCuentaBancariaAction,
  cambiarEstadoCuentaBancariaAction,
  crearCuentaBancariaAction,
  listarCuentasBancariasAction,
} from "../acciones";
import { useCatalogoOpciones } from "../../comun/components/CatalogoOpciones";

function etiquetaDe(opciones: OpcionSelect[], id: string | null): string {
  return etiquetaOpcion(opciones, id);
}

export function TablaCuentasBancarias() {
  const { bancos, unidadesOrganizacionales } = useCatalogoOpciones();

  const campos = useMemo<CampoFormulario[]>(
    () => [
      {
        nombre: "banco_id",
        etiqueta: "Banco",
        tipo: "select",
        opciones: bancos,
        requerido: true,
      },
      {
        nombre: "unidad_organizacional_id",
        etiqueta: "Unidad organizacional",
        tipo: "select",
        requerido: true,
        opciones: unidadesOrganizacionales,
        buscarOpciones: true,
      },
      {
        nombre: "nro_cuenta",
        etiqueta: "Número de cuenta",
        tipo: "text",
        requerido: true,
        maxLength: 50,
      },
      {
        nombre: "nombre_cuenta",
        etiqueta: "Nombre de la cuenta",
        requerido: true,
        maxLength: 150,
        ancho: 12,
      },
      { 
        nombre: "tipo", 
        etiqueta: "Tipo", 
        tipo: "select", 
        opciones: [
          { valor: "CORRIENTE", etiqueta: "CORRIENTE" },
          { valor: "AHORRO", etiqueta: "AHORRO" },
          { valor: "RECAUDADORA", etiqueta: "RECAUDADORA" },
          { valor: "FISCAL", etiqueta: "FISCAL" }
        ],
        requerido: true 
      },
    ],
    [bancos, unidadesOrganizacionales],
  );

  const columnas: GridColDef<CuentaBancaria>[] = [
    { field: "nro_cuenta", headerName: "N° cuenta", minWidth: 160, flex: 0.8 },
    { field: "nombre_cuenta", headerName: "Nombre", minWidth: 240, flex: 1.3 },
    {
      field: "banco_id",
      headerName: "Banco",
      minWidth: 200,
      flex: 1,
      valueGetter: (_valor, fila) => etiquetaDe(bancos, fila.banco_id),
    },
    {
      field: "unidad_organizacional_id",
      headerName: "Unidad organizacional",
      minWidth: 220,
      flex: 1.2,
      valueGetter: (_valor, fila) =>
        fila.unidad_organizacional_nombre ??
        etiquetaDe(unidadesOrganizacionales, fila.unidad_organizacional_id),
    },
    { field: "tipo", headerName: "Tipo", minWidth: 120, flex: 0.5 },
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
  ];

  return (
    <TablaRecurso<CuentaBancaria>
      cargar={listarCuentasBancariasAction}
      esquema={cuentaBancariaSchema}
      columnas={columnas}
      campos={campos}
      valoresIniciales={(fila) => ({
        banco_id: fila?.banco_id ?? "",
        unidad_organizacional_id: fila?.unidad_organizacional_id ?? "",
        nro_cuenta: fila?.nro_cuenta ?? "",
        nombre_cuenta: fila?.nombre_cuenta ?? "",
        tipo: fila?.tipo ?? "",
      })}
      crear={crearCuentaBancariaAction}
      actualizar={actualizarCuentaBancariaAction}
      cambiarEstado={cambiarEstadoCuentaBancariaAction}
      permisos={{
        crear: PERMISOS.cuentaBancariaGestionar,
        editar: PERMISOS.cuentaBancariaGestionar,
        estado: PERMISOS.cuentaBancariaGestionar,
      }}
      etiquetaCrear="Nueva cuenta"
      etiquetaEntidad="cuenta bancaria"
      searchPlaceholder="Buscar por número, nombre o unidad organizacional…"
      filtrosDinamicos={(parametros, actualizarFiltro) => (
        <>
          <Autocomplete
            disableClearable
            options={unidadesOrganizacionales}
            value={
              unidadesOrganizacionales.find(
                (unidad) => unidad.valor === parametros.unidad_organizacional_id,
              ) ?? undefined
            }
            getOptionLabel={(opcion) => opcion.etiqueta}
            isOptionEqualToValue={(opcion, seleccionado) =>
              opcion.valor === seleccionado.valor
            }
            onChange={(_, unidad) =>
              actualizarFiltro(
                "unidad_organizacional_id",
                unidad?.valor || undefined,
              )
            }
            renderOption={(props, opcion) => {
              const { key, ...opcionProps } = props;
              const datos = opcion as OpcionSelect & {
                nro_arancel?: string;
                descripcion?: string;
                grupo?: string;
              };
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
                  {datos.nro_arancel ? (
                    <Typography
                      sx={{
                        fontWeight: 800,
                        fontSize: 14,
                        color: "primary.main",
                        lineHeight: 1.3,
                        textAlign: "left",
                        width: "100%",
                      }}
                    >
                      {datos.nro_arancel}
                    </Typography>
                  ) : null}
                  <Typography
                    variant="body2"
                    color="text.primary"
                    sx={{
                      lineHeight: 1.35,
                      textAlign: "left",
                      width: "100%",
                    }}
                  >
                    {datos.descripcion ?? opcion.etiqueta}
                  </Typography>
                </Box>
              );
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                size="small"
                label="Unidad organizacional"
                placeholder="Buscar unidad..."
              />
            )}
            noOptionsText="No se encontraron unidades"
            sx={{ minWidth: 260, maxWidth: "100%" }}
          />
          
          <Autocomplete
            disableClearable
            options={[
              { valor: "TODOS", etiqueta: "Todos los estados" },
              { valor: "ACTIVO", etiqueta: "Activos" },
              { valor: "INACTIVO", etiqueta: "Inactivos" },
            ]}
            value={
              [
                { valor: "TODOS", etiqueta: "Todos los estados" },
                { valor: "ACTIVO", etiqueta: "Activos" },
                { valor: "INACTIVO", etiqueta: "Inactivos" },
              ].find((estado) => estado.valor === (parametros.status || "TODOS")) || undefined
            }
            getOptionLabel={(opcion) => opcion.etiqueta}
            isOptionEqualToValue={(opcion, seleccionado) =>
              opcion.valor === seleccionado.valor
            }
            onChange={(_, estado) =>
              actualizarFiltro("status", estado?.valor || "TODOS")
            }
            renderInput={(params) => (
              <TextField
                {...params}
                size="small"
                label="Estado"
              />
            )}
            sx={{ minWidth: 200 }}
          />
        </>
      )}
      mostrarRefrescar
      erroresServidorComoToast
    />
  );
}
