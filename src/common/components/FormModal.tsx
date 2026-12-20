"use client";

import { useId } from "react";
import {
  Dialog, DialogActions, DialogContent, DialogTitle,
  IconButton, Divider, Box,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

interface Props {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  actions?: React.ReactNode;
  maxWidth?: "xs" | "sm" | "md" | "lg";
}

/**
 * Modal base reutilizable para formularios de creación/edición.
 * Bloquea el cierre mientras hay una operación en curso (controlado por el padre).
 */
export function FormModal({
  open, title, onClose, children, actions, maxWidth = "sm",
}: Props) {
  const titleId = useId();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth={maxWidth}
      aria-labelledby={titleId}
    >
      <DialogTitle sx={{ pr: 6 }}>
        <Box component="span" id={titleId}>
          {title}
        </Box>
        <IconButton
          onClick={onClose}
          aria-label="Cerrar"
          sx={{ position: "absolute", right: 8, top: 8, width: 36, height: 36 }}
          size="small"
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <Divider />
      <DialogContent dividers>
        <Box sx={{ pt: 1 }}>{children}</Box>
      </DialogContent>
      {actions ? <DialogActions sx={{ px: 3, py: 2 }}>{actions}</DialogActions> : null}
    </Dialog>
  );
}