"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Tooltip, IconButton } from "@mui/material";
import SettingsIcon from "@mui/icons-material/Settings";

import { useToast } from "@/common/components/ToastProvider";
import { ValorCalculo } from "../tipos-calculo";
import { DialogoFormularioCalculo } from "./DialogoFormularioArancelCalculo";
import {
  crearArancelCalculoAction,
  tieneConfiguracionArancelAction,
} from "../acciones";

import { RUTAS } from "@/features/seguridad/comun/constantes";
import {
  construirConfiguracion,
  obtenerCamposCalculo,
  valoresInicialesCalculo,
  type TipoCalculo,
} from "./plantillas-calculo";

interface Props {
  arancelDetalleId: string;
}

export function DialogoConfigurarCalculo({ arancelDetalleId }: Props) {
  const router = useRouter();
  const toast = useToast();

  const [abierto, setAbierto] = useState(false);
  const [verificando, setVerificando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [tipoCalculo, setTipoCalculo] =
    useState<TipoCalculo>("PROTOCOLIZACION");

  const campos = useMemo(
    () => obtenerCamposCalculo(tipoCalculo),
    [tipoCalculo],
  );

  const valoresIniciales = useMemo(
    () => ({
      arancel_detalle_id: arancelDetalleId,
      nombre: "",
      vigencia_desde: "",
      vigencia_hasta: "",
      origen_calculo: "SISTEMA",
      tipo_calculo: tipoCalculo,
      ...valoresInicialesCalculo(tipoCalculo, null),
    }),
    [arancelDetalleId, tipoCalculo],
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

  const guardar = async (valores: Record<string, ValorCalculo>) => {
    setGuardando(true);

    try {
      const configuracion = construirConfiguracion(tipoCalculo, valores);

      const resultado = await crearArancelCalculoAction({
        ...valores,
        arancel_detalle_id: arancelDetalleId,
        tipo_calculo: tipoCalculo,
        configuracion: JSON.stringify(configuracion),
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

      <DialogoFormularioCalculo
        abierto={abierto}
        titulo="Configurar cálculo de detalle"
        campos={campos}
        valoresIniciales={valoresIniciales}
        guardando={guardando}
        error={null}
        textoGuardar="Crear configuración"
        onCerrar={() => setAbierto(false)}
        onGuardar={guardar}
        onCambioCampo={(nombre, valor) => {
          if (nombre === "tipo_calculo") {
            setTipoCalculo(valor as TipoCalculo);
          }
        }}
      />
    </>
  );
}
