"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Tooltip, IconButton } from "@mui/material";
import SettingsIcon from "@mui/icons-material/Settings";

import { useToast } from "@/common/components/ToastProvider";
import { DialogoFormularioArancel } from "../../comun/components/DialogoFormularioArancel";

import type {
  CampoFormulario,
  ValorFormulario,
} from "../../comun/components/tipos";

import {
  crearArancelCalculoAction,
  tieneConfiguracionArancelAction,
} from "../acciones";

import { arancelCalculoSchema } from "../schemas/arancel-calculo.schema";
import { RUTAS } from "@/features/seguridad/comun/constantes";

interface Props {
  arancelDetalleId: string;
}

export function DialogoConfigurarCalculo({ arancelDetalleId }: Props) {
  const router = useRouter();
  const toast = useToast();

  const [abierto, setAbierto] = useState(false);
  const [verificando, setVerificando] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const campos = useMemo<CampoFormulario[]>(
    () => [
      {
        nombre: "nombre",
        etiqueta: "Nombre de configuración",
        requerido: true,
        maxLength: 150,
      },
      {
        nombre: "vigencia_desde",
        etiqueta: "Vigente desde",
        tipo: "date",
        requerido: true,
      },
      {
        nombre: "vigencia_hasta",
        etiqueta: "Vigente hasta",
        tipo: "date",
      },
    ],
    [],
  );

  const verificarConfiguracion = async () => {
    setVerificando(true);

    try {
      const resultado = await tieneConfiguracionArancelAction(arancelDetalleId);

      if (!resultado.ok) {
        toast.error(resultado.mensaje);
        return;
      }

      if (resultado.datos.permite_calculo) {
        router.push(
          `${RUTAS.arancelCalculo}?arancel_detalle_id=${arancelDetalleId}`,
        );
        return;
      }

      setAbierto(true);
    } catch {
      toast.error("No fue posible verificar la configuración.");
    } finally {
      setVerificando(false);
    }
  };

  const guardar = async (valores: Record<string, ValorFormulario>) => {
    setGuardando(true);

    try {
      const resultado = await crearArancelCalculoAction({
        ...valores,
        arancel_detalle_id: arancelDetalleId,
      });

      if (!resultado.ok) {
        toast.error(resultado.mensaje);
        return;
      }

      toast.success(resultado.mensaje);
      setAbierto(false);

      router.push(
        `${RUTAS.arancelCalculo}?arancel_detalle_id=${arancelDetalleId}`,
      );

      router.refresh();
    } catch {
      toast.error("No fue posible crear la configuración.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <>
      <Tooltip title="Configurar cálculo">
        <span>
          <IconButton
            size="small"
            color="primary"
            disabled={verificando}
            onClick={() => void verificarConfiguracion()}
          >
            <SettingsIcon />
          </IconButton>
        </span>
      </Tooltip>

      <DialogoFormularioArancel
        abierto={abierto}
        titulo="Configurar cálculo de detalle"
        campos={campos}
        valoresIniciales={{
          arancel_detalle_id: arancelDetalleId,
          nombre: "",
          vigencia_desde: "",
          vigencia_hasta: "",
        }}
        guardando={guardando}
        error={null}
        esquema={arancelCalculoSchema}
        textoGuardar="Crear configuración"
        onCerrar={() => setAbierto(false)}
        onGuardar={guardar}
      />
    </>
  );
}
