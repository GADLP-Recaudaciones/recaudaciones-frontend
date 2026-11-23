"use client";

import { personaJuridicaSchema } from "../schemas/persona-juridica.schema";
/**
 * Módulo: Catálogos
 * Archivo: TablaPersonasJuridicas.tsx
 *
 * Listado y formulario de personas jurídicas.
 */

import type { GridColDef } from "@mui/x-data-grid";
import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import type { CampoFormulario } from "@/features/shared/crud/tipos";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import type { PersonaJuridica } from "../tipos";
import {
  actualizarPersonaJuridicaAction,
  cambiarEstadoPersonaJuridicaAction,
  crearPersonaJuridicaAction,
  listarPersonasJuridicasAction,
} from "../acciones";

export function TablaPersonasJuridicas() {
  const columnas: GridColDef<PersonaJuridica>[] = [
    { field: "nit", headerName: "NIT", minWidth: 140, flex: 0.6 },
    { field: "razon_social", headerName: "Razón social", minWidth: 300, flex: 1.8 },
    {
      field: "telefono",
      headerName: "Teléfono",
      minWidth: 130,
      flex: 0.5,
      valueGetter: (_valor, fila) => fila.telefono ?? "—",
    },
    {
      field: "email",
      headerName: "Correo",
      minWidth: 220,
      flex: 1,
      valueGetter: (_valor, fila) => fila.email ?? "—",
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

  const campos: CampoFormulario[] = [
    { nombre: "nit", etiqueta: "NIT", requerido: true, maxLength: 30 },
    { nombre: "razon_social", etiqueta: "Razón social", requerido: true, maxLength: 250, ancho: 12 },
    { nombre: "telefono", etiqueta: "Teléfono", maxLength: 20 },
    { nombre: "email", etiqueta: "Correo", tipo: "email" },
    { nombre: "domicilio", etiqueta: "Domicilio", tipo: "multiline", maxLength: 250 },
  ];

  return (
    <TablaRecurso<PersonaJuridica>
      cargar={listarPersonasJuridicasAction}
      esquema={personaJuridicaSchema}
      columnas={columnas}
      campos={campos}
      valoresIniciales={(fila) => ({
        nit: fila?.nit ?? "",
        razon_social: fila?.razon_social ?? "",
        telefono: fila?.telefono ?? "",
        email: fila?.email ?? "",
        domicilio: fila?.domicilio ?? "",
      })}
      crear={crearPersonaJuridicaAction}
      actualizar={actualizarPersonaJuridicaAction}
      cambiarEstado={cambiarEstadoPersonaJuridicaAction}
      permisos={{
        crear: PERMISOS.personaJuridicaGestionar,
        editar: PERMISOS.personaJuridicaGestionar,
        estado: PERMISOS.personaJuridicaGestionar,
      }}
      etiquetaCrear="Nueva persona jurídica"
      etiquetaEntidad="persona jurídica"
      searchPlaceholder="Buscar por NIT o razón social…"
      mostrarRefrescar
      erroresServidorComoToast
    />
  );
}
