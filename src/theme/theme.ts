import { createTheme } from "@mui/material/styles";
import {
  brand,
  elevation,
  feedback,
  shape,
  surfaces,
  text,
} from "./tokens";

/**
 * Tema único del sistema. Los valores salen de `tokens.ts` para que no haya
 * hexadecimales sueltos por los componentes.
 */
export const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: brand.primary,
      dark: brand.primaryDark,
      light: brand.primaryLight,
      contrastText: brand.primaryContrast,
    },
    secondary: {
      main: brand.accent,
      dark: brand.accentDark,
      light: brand.accentLight,
    },
    success: { main: feedback.success, light: feedback.successLight },
    warning: { main: feedback.warning, light: feedback.warningLight },
    error: { main: feedback.error, light: feedback.errorLight },
    info: { main: feedback.info, light: feedback.infoLight },
    text: { primary: text.primary, secondary: text.secondary },
    divider: surfaces.border,
    background: { default: surfaces.page, paper: surfaces.paper },
  },
  // MUI multiplica los `borderRadius` numéricos de `sx` por este valor.
  shape: { borderRadius: shape.base },
  typography: {
    // La familia se resuelve en el equipo; no dependemos de una descarga
    // externa para que el render sea el mismo en todas las estaciones.
    fontFamily:
      '"Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
    subtitle1: { fontWeight: 600 },
    subtitle2: { fontWeight: 600 },
    button: { textTransform: "none", fontWeight: 700 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          minWidth: 320,
          backgroundColor: surfaces.page,
          color: text.primary,
        },
        "::selection": {
          backgroundColor: brand.primaryLight,
          color: brand.primaryDark,
        },
        "a:focus-visible, button:focus-visible, [role='button']:focus-visible": {
          outline: `3px solid ${feedback.info}`,
          outlineOffset: 2,
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          minHeight: 40,
          borderRadius: shape.radiusSm,
          paddingInline: 16,
          transition:
            "background-color 150ms ease, border-color 150ms ease, box-shadow 150ms ease",
          "&.Mui-focusVisible": {
            outline: `3px solid ${feedback.info}`,
            outlineOffset: 2,
          },
        },
        sizeSmall: { minHeight: 36, paddingInline: 12 },
      },
    },
    MuiPaper: {
      defaultProps: { variant: "outlined" },
      styleOverrides: {
        root: { borderColor: surfaces.border, borderRadius: shape.radius },
      },
    },
    MuiCard: {
      defaultProps: { variant: "outlined" },
      styleOverrides: {
        root: {
          borderColor: surfaces.border,
          borderRadius: shape.radius,
          boxShadow: elevation.card,
        },
      },
    },
    MuiTextField: { defaultProps: { size: "small" } },
    MuiSelect: { defaultProps: { size: "small" } },
    MuiFormControl: { defaultProps: { size: "small" } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: shape.radiusSm,
          backgroundColor: surfaces.paper,
          transition: "background-color 150ms ease, box-shadow 150ms ease",
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: surfaces.borderStrong,
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: brand.primary,
          },
          "&.Mui-focused": {
            boxShadow: `0 0 0 3px ${brand.primaryLight}`,
          },
        },
      },
    },
    MuiFormLabel: {
      styleOverrides: {
        root: { color: text.secondary, fontWeight: 500 },
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: { marginLeft: 2, lineHeight: 1.4 },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 700,
          backgroundColor: surfaces.muted,
          color: text.primary,
          whiteSpace: "nowrap",
        },
        root: { borderColor: surfaces.border, fontVariantNumeric: "tabular-nums" },
      },
    },
    MuiChip: {
      defaultProps: { size: "small" },
      styleOverrides: {
        // El dorado se mantiene en el borde; el texto usa una variante más
        // oscura para cumplir contraste AA en etiquetas pequeñas.
        colorSecondary: {
          "&.MuiChip-outlined": {
            color: brand.accentDark,
            borderColor: brand.accent,
          },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: shape.radiusLg,
          boxShadow: elevation.raised,
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: { borderRadius: shape.radiusSm, alignItems: "flex-start" },
        message: { lineHeight: 1.5 },
      },
    },
    MuiTooltip: {
      defaultProps: { arrow: true },
      styleOverrides: {
        tooltip: { fontSize: 12, borderRadius: shape.radiusSm },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: { borderRadius: shape.radiusSm },
      },
    },
  },
});
