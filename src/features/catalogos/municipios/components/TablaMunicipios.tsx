"use client";

import { useEffect, useMemo, useState } from "react";
import type { GridColDef } from "@mui/x-data-grid";
import { MenuItem, TextField } from "@mui/material";
import { GridActionsCellItem } from "@mui/x-data-grid";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import { AccionConTooltip } from "@/features/shared/crud/AccionConTooltip";
import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import type { CampoFormulario, OpcionSelect } from "@/features/shared/crud/tipos";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { SelectorEstado } from "@/features/seguridad/comun/components/SelectorEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import type { ParametrosListado } from "@/features/seguridad/comun/tipos";
import type { Municipio, ProvinciaMunicipioOpcion } from "../tipos";
import { MapaMunicipioDialog } from "./MapaMunicipioDialog";
import { municipioSchema } from "../schemas/municipio.schema";
import { actualizarMunicipioAction, cambiarEstadoMunicipioAction, crearMunicipioAction, listarMunicipiosAction } from "../acciones";

const CAMPOS_MUNICIPIO: CampoFormulario[] = [
  {
    nombre: "codigo_municipio",
    etiqueta: "Código municipal",
    requerido: false,
    maxLength: 6,
    ayuda: "Se genera automáticamente a partir de la provincia seleccionada (2 dígitos de departamento + 4 de provincia).",
    soloLectura: true,
  },
  { nombre: "provincia_id", etiqueta: "Provincia", tipo: "select", requerido: true, opciones: [], opcionesDinamicas: true, placeholderBusqueda: "Buscar provincia…" },
  { nombre: "nombre", etiqueta: "Nombre del municipio", requerido: true, maxLength: 150, mayusculas: true },
  { nombre: "latitud", etiqueta: "Latitud", tipo: "number", min: -90, max: 90, step: 0.000001, ayuda: "Opcional. Ingrese junto con la longitud." },
  { nombre: "longitud", etiqueta: "Longitud", tipo: "number", min: -180, max: 180, step: 0.000001, ayuda: "Opcional. Ingrese junto con la latitud." },
];

function formatoFecha(valor: string | Date | null) {
  return valor ? new Date(valor).toLocaleString("es-BO") : "—";
}

function codigoSugerido(provinciaId: string, provincias: ProvinciaMunicipioOpcion[]): string {
  const provincia = provincias.find((item) => item.id === provinciaId);
  if (!provincia) return "";
  const codigo = `${provincia.codigo_departamento ?? ""}${provincia.codigo_provincia}`;
  return /^\d{6}$/.test(codigo) ? codigo : "";
}

export function TablaMunicipios({ provincias }: { provincias: ProvinciaMunicipioOpcion[] }) {
  const [municipioEnMapa, setMunicipioEnMapa] = useState<Municipio | null>(null);
  const opcionesProvincia: OpcionSelect[] = provincias.map((provincia) => ({
    valor: provincia.id,
    etiqueta: `${provincia.codigo_provincia} · ${provincia.nombre} · ${provincia.departamento_nombre}`,
  }));

  const columnas: GridColDef<Municipio>[] = [
    { field: "codigo_municipio", headerName: "Código", minWidth: 115, flex: 0.55 },
    { field: "nombre", headerName: "Municipio", minWidth: 190, flex: 1 },
    { field: "provincia_nombre", headerName: "Provincia", minWidth: 160, flex: 0.9 },
    { field: "departamento_nombre", headerName: "Departamento", minWidth: 160, flex: 0.9 },
    { field: "coordenadas", headerName: "Coordenadas", minWidth: 175, sortable: false, valueGetter: (_value, row) => row.coordenadas ? `${row.coordenadas.lat}, ${row.coordenadas.lng}` : "—" },
    { field: "estado", headerName: "Estado", minWidth: 105, sortable: false, renderCell: (params) => <EtiquetaEstado estado={params.row.estado} /> },
    { field: "_user_created", headerName: "Creado por", minWidth: 145, sortable: false, valueFormatter: (value) => value || "—" },
    { field: "_created_at", headerName: "Fecha de creación", minWidth: 175, sortable: false, valueFormatter: formatoFecha },
    { field: "_user_update", headerName: "Actualizado por", minWidth: 145, sortable: false, valueFormatter: (value) => value || "—" },
    { field: "_updated_at", headerName: "Última actualización", minWidth: 190, sortable: false, valueFormatter: formatoFecha },
  ];

  return (
    <>
    <TablaRecurso<Municipio>
      cargar={listarMunicipiosAction}
      esquema={municipioSchema}
      columnas={columnas}
      campos={CAMPOS_MUNICIPIO}
      valoresIniciales={(fila) => ({
        codigo_municipio: fila?.codigo_municipio ?? "",
        provincia_id: fila?.provincia_id ?? "",
        nombre: fila?.nombre ?? "",
        latitud: fila?.coordenadas ? String(fila.coordenadas.lat) : "",
        longitud: fila?.coordenadas ? String(fila.coordenadas.lng) : "",
      })}
      crear={crearMunicipioAction}
      actualizar={actualizarMunicipioAction}
      cambiarEstado={cambiarEstadoMunicipioAction}
      permisos={{ crear: PERMISOS.municipioGestionar, editar: PERMISOS.municipioGestionar, estado: PERMISOS.municipioGestionar }}
      opcionesDinamicas={{ provincia_id: opcionesProvincia }}
      etiquetaCrear="Nuevo municipio"
      etiquetaEntidad="municipio"
      searchPlaceholder="Buscar por código, municipio o provincia…"
      mostrarRefrescar
      erroresServidorComoToast
      accionesExtra={(municipio) => municipio.coordenadas ? [
        <GridActionsCellItem
          key="mapa"
          icon={<AccionConTooltip titulo="Ver ubicación en el mapa" icono={<LocationOnOutlinedIcon />} />}
          label="Ver mapa"
          onClick={() => setMunicipioEnMapa(municipio)}
        />,
      ] : []}
      filtrosDinamicos={(parametros, actualizarFiltro) => (
        <>
          <TextField
            select
            size="small"
            label="Provincia"
            value={String(parametros.provincia_id ?? "TODAS")}
            onChange={(evento) => actualizarFiltro("provincia_id", evento.target.value === "TODAS" ? undefined : evento.target.value)}
            sx={{ minWidth: 210 }}
          >
            <MenuItem value="TODAS">Todas las provincias</MenuItem>
            {opcionesProvincia.map((opcion) => <MenuItem key={opcion.valor} value={opcion.valor}>{opcion.etiqueta}</MenuItem>)}
          </TextField>
          <SelectorEstado valor={String(parametros.status ?? "TODOS")} onChange={(valor) => actualizarFiltro("status", valor)} />
        </>
      )}
    />
    <MapaMunicipioDialog municipio={municipioEnMapa} onClose={() => setMunicipioEnMapa(null)} />
    </>
  );
}