"use client";

import { Button, ButtonProps } from "@mui/material";

interface Props extends ButtonProps {
  loading?: boolean;
}

/**
 * Botón con estado de carga.
 *
 * Mantiene visible la etiqueta de la acción mientras MUI superpone el
 * indicador de progreso. Así el usuario no pierde de vista qué está esperando
 * y los botones de texto con ancho variable no se encogen.
 */
export function LoadingButton({
  loading,
  children,
  disabled,
  startIcon,
  ...rest
}: Props) {
  return (
    <Button
      {...rest}
      disabled={disabled}
      loading={loading}
      loadingPosition="start"
      startIcon={loading ? undefined : startIcon}
      aria-busy={loading || undefined}
    >
      {children}
    </Button>
  );
}
