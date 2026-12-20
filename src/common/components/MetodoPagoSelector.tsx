"use client";

import {
  Box,
  FormControlLabel,
  Radio,
  RadioGroup,
  Stack,
  Typography,
} from "@mui/material";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import EditNoteOutlinedIcon from "@mui/icons-material/EditNoteOutlined";
import QrCode2OutlinedIcon from "@mui/icons-material/QrCode2Outlined";

export type MetodoPago = "MANUAL" | "QR";

const OPCIONES: Record<
  MetodoPago,
  { titulo: string; descripcion: string; icono: React.ReactNode }
> = {
  MANUAL: {
    titulo: "Pago manual",
    descripcion: "Registre un pago realizado con sus referencias.",
    icono: <EditNoteOutlinedIcon fontSize="small" />,
  },
  QR: {
    titulo: "Pago con código QR",
    descripcion: "Genere un QR y confírmelo desde el celular.",
    icono: <QrCode2OutlinedIcon fontSize="small" />,
  },
};

function TarjetaMetodo({
  metodo,
  activo,
}: {
  metodo: MetodoPago;
  activo: boolean;
}) {
  const opcion = OPCIONES[metodo];

  return (
    <FormControlLabel
      value={metodo}
      control={<Radio color="primary" />}
      label={
        <Stack
          direction="row"
          spacing={1.25}
          sx={{ alignItems: "flex-start", minWidth: 0 }}
        >
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: 1.5,
              flexShrink: 0,
              display: "grid",
              placeItems: "center",
              bgcolor: activo ? "primary.main" : "action.selected",
              color: activo ? "common.white" : "text.secondary",
            }}
          >
            {activo ? (
              <CheckCircleOutlineOutlinedIcon fontSize="small" />
            ) : (
              opcion.icono
            )}
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontWeight: 700, fontSize: 14, lineHeight: 1.3 }}>
              {opcion.titulo}
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: "block", mt: 0.25, lineHeight: 1.4 }}
            >
              {opcion.descripcion}
            </Typography>
          </Box>
        </Stack>
      }
      sx={{
        m: 0,
        width: "100%",
        alignItems: "flex-start",
        p: 1.5,
        border: "1px solid",
        borderColor: activo ? "primary.main" : "divider",
        borderRadius: 2,
        bgcolor: activo ? "action.selected" : "background.paper",
        transition: (theme) =>
          theme.transitions.create(["border-color", "background-color"]),
        "&:hover": {
          borderColor: "primary.main",
          bgcolor: activo ? "action.selected" : "action.hover",
        },
        "& .MuiRadio-root": { p: 0.75, mr: 0.5 },
        "& .MuiFormControlLabel-label": { flex: 1, minWidth: 0 },
      }}
    />
  );
}

/**
 * Selector único de método de pago.
 *
 * Usa radios nativos de MUI para que todo el flujo sea operable con teclado
 * (flechas, Espacio y Enter) y para que el lector de pantalla anuncie la
 * opción seleccionada.
 */
export function MetodoPagoSelector({
  value,
  onChange,
}: {
  value: MetodoPago;
  onChange: (metodo: MetodoPago) => void;
}) {
  return (
    <RadioGroup
      aria-label="Método de registro del pago"
      value={value}
      onChange={(event) => onChange(event.target.value as MetodoPago)}
      sx={{ gap: 1.25 }}
    >
      <TarjetaMetodo metodo="MANUAL" activo={value === "MANUAL"} />

      <Box
        sx={{
          mt: 0.5,
          pt: 1.5,
          borderTop: "1px dashed",
          borderColor: "divider",
        }}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 1.25,
          }}
        >
          <TarjetaMetodo metodo="QR" activo={value === "QR"} />
        </Box>
      </Box>
    </RadioGroup>
  );
}
