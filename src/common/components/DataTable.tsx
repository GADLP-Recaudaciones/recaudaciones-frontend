"use client";

import { ReactNode, useMemo } from "react";
import {
  DataGrid,
  GridColDef,
  GridOverlay,
  GridPaginationModel,
  GridSortModel,
  GridValidRowModel,
  GridRowParams,
} from "@mui/x-data-grid";
import {
  Box,
  Button,
  InputAdornment,
  IconButton,
  LinearProgress,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { esES as dataGridEsES } from "@mui/x-data-grid/locales";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import RefreshOutlinedIcon from "@mui/icons-material/RefreshOutlined";

import type { PaginationMeta } from "@/types/types";
import { shape } from "@/theme/tokens";

interface Props<T extends GridValidRowModel & { id: string }> {
  rows: T[];
  columns: GridColDef<T>[];
  loading?: boolean;

  /**
   * Modo de paginación.
   * - "server": requiere meta y onPaginationChange.
   * - "client": MUI pagina los rows localmente.
   */
  paginationMode?: "server" | "client";

  /** Sólo en modo server. */
  meta?: PaginationMeta;
  onPaginationChange?: (model: GridPaginationModel) => void;
  onSortChange?: (model: GridSortModel) => void;

  search?: string;
  onSearchChange?: (value: string) => void;
  hideSearch?: boolean;
  searchPlaceholder?: string;

  onCreate?: () => void;
  createLabel?: string;
  extraToolbar?: ReactNode;
  toolbarActions?: ReactNode;
  onRefresh?: () => void;

  minHeight?: number;
  hideLinearProgress?: boolean;
  density?: "compact" | "standard" | "comfortable";
  disableRowSelectionOnClick?: boolean;
  onRowClick?: (parametros: GridRowParams<T>) => void;

  /** Nombre accesible de la tabla. */
  ariaLabel?: string;
  /** Modelo de visibilidad para ocultar columnas secundarias en pantallas chicas. */
  columnVisibilityModel?: Record<string, boolean>;
  /** Texto para el estado sin filas; si hay filtros activos se usa uno específico. */
  emptyMessage?: string;
  /** Indica que la ausencia de filas puede deberse a filtros aplicados. */
  filtersActive?: boolean;
}

export function DataTable<T extends GridValidRowModel & { id: string }>({
  rows,
  columns,
  loading = false,
  paginationMode = "server",
  meta,
  onPaginationChange,
  onSortChange,
  search = "",
  onSearchChange,
  hideSearch = false,
  searchPlaceholder = "Buscar...",
  onCreate,
  createLabel = "Nuevo",
  extraToolbar,
  toolbarActions,
  onRefresh,
  minHeight = 320,
  hideLinearProgress = false,
  density = "standard",
  disableRowSelectionOnClick = true,
  onRowClick,
  ariaLabel,
  columnVisibilityModel,
  emptyMessage,
  filtersActive = false,
}: Props<T>) {
  const isServer = paginationMode === "server";

  const serverProps = useMemo(() => {
    if (!isServer || !meta) return {};

    return {
      rowCount: meta.total,
      paginationModel: {
        page: Math.max(0, meta.page - 1),
        pageSize: meta.limit,
      } as GridPaginationModel,
      onPaginationModelChange: onPaginationChange,
      onSortModelChange: onSortChange,
    };
  }, [isServer, meta, onPaginationChange, onSortChange]);

  const hasToolbarContent =
    !hideSearch ||
    !!extraToolbar ||
    !!toolbarActions ||
    !!onCreate ||
    !!onRefresh;

  const hayFiltrosActivos = filtersActive || Boolean(search.trim());
  const textoVacio =
    emptyMessage ??
    (hayFiltrosActivos
      ? "No se encontraron registros con los filtros actuales."
      : "No hay registros para mostrar.");

  const noRowsOverlay = () => (
    <GridOverlay>
      <Stack spacing={1} sx={{ alignItems: "center", py: 2, px: 1 }}>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ textAlign: "center" }}
        >
          {textoVacio}
        </Typography>
        {hayFiltrosActivos && onRefresh ? (
          <Button size="small" variant="outlined" onClick={onRefresh}>
            Limpiar filtros
          </Button>
        ) : null}
      </Stack>
    </GridOverlay>
  );

  // Buscador
  const searchField = !hideSearch ? (
    <TextField
      fullWidth
      value={search}
      onChange={(e) => onSearchChange?.(e.target.value)}
      placeholder={searchPlaceholder}
      size="small"
      sx={{
        flex: "1 1 360px",
        width: "auto",
        minWidth: 0,

        "& .MuiOutlinedInput-root": {
          borderRadius: `${shape.radiusSm}px`,
          backgroundColor: "background.paper",
          height: 40,

          "& fieldset": {
            borderColor: "divider",
          },

          "&:hover fieldset": {
            borderColor: "primary.main",
          },

          "&.Mui-focused fieldset": {
            borderColor: "primary.main",
          },
        },
      }}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon fontSize="small" color="action" />
            </InputAdornment>
          ),
        },
        htmlInput: { "aria-label": searchPlaceholder },
      }}
    />
  ) : null;

  // Botón crear
  const createButton = onCreate ? (
    <Button
      variant="contained"
      startIcon={<AddIcon />}
      onClick={onCreate}
      sx={{
        height: 40,
        px: 2.5,
        borderRadius: `${shape.radiusSm}px`,
        whiteSpace: "nowrap",
        width: "auto",
        minWidth: { xs: "100%", sm: 132 },
        fontWeight: 700,
        flex: "0 0 auto",
        boxShadow: "none",
        backgroundColor: "primary.main",

        "&:hover": {
          backgroundColor: "primary.dark",
          boxShadow: "0 3px 10px rgba(15, 58, 81, 0.18)",
        },
      }}
    >
      {createLabel}
    </Button>
  ) : null;

  return (
    <Paper
      variant="outlined"
      sx={{
        p: { xs: 1, md: 1.5 },
        borderRadius: `${shape.radius}px`,
        borderColor: "divider",
        boxShadow: "0 2px 10px rgba(16, 42, 56, 0.04)",
        bgcolor: "background.paper",
        minWidth: 0,
        width: "100%",
        overflow: "hidden",
      }}
    >
      {/* TOOLBAR RESPONSIVE */}
      {hasToolbarContent && (
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 1.5,
            // Sin `minWidth: 0` los hijos flex no pueden encogerse y la barra
            // desborda el ancho de la tarjeta.
            minWidth: 0,
            mb: 2,

            // Buscador
            "& .toolbar-search": {
              flex: "1 1 360px",
              width: "auto",
              minWidth: 0,
            },

            // Filtros y estados
            "& .toolbar-filters": {
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 1.25,
              flex: "0 1 auto",
              minWidth: 0,
              width: "auto",
            },

            "& .toolbar-filters > *": {
              minWidth: 150,
              maxWidth: "100%",
              flex: "0 1 200px",
            },

            "& .toolbar-filters .MuiFormControl-root": {
              minWidth: 150,
              width: 200,
              maxWidth: 220,
            },

            "& .toolbar-actions": {
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 1,
              flex: "0 1 auto",
              minWidth: 0,
            },

            "& .toolbar-actions > *": {
              flex: "0 0 auto",
              maxWidth: "100%",
            },

            // Botón Nuevo
            "& .toolbar-create": {
              flex: "0 0 auto",
              width: "auto",
              marginLeft: "auto",
            },

            // Móvil
            "@media (max-width: 599px)": {
              alignItems: "stretch",
              "& .toolbar-search": {
                flex: "1 1 100%",
                width: "100%",
              },

              "& .toolbar-filters": {
                flex: "1 1 100%",
                width: "100%",
              },

              "& .toolbar-filters > *": {
                flex: "1 1 100%",
                width: "100%",
                maxWidth: "none",
              },

              "& .toolbar-filters .MuiFormControl-root": {
                width: "100%",
                maxWidth: "none",
              },

              "& .toolbar-actions": {
                flex: "1 1 auto",
                width: "auto",
                justifyContent: "flex-start",
              },

              "& .toolbar-create": {
                width: "100%",
                marginLeft: 0,
              },

              "& .toolbar-create .MuiButton-root": {
                width: "100%",
              },
            },
          }}
        >
          {/* BUSCADOR */}
          {!hideSearch && <Box className="toolbar-search">{searchField}</Box>}

          {/* ESTADOS Y FILTROS */}
          {extraToolbar && (
            <Box className="toolbar-filters">{extraToolbar}</Box>
          )}

          {toolbarActions && (
            <Box className="toolbar-actions">{toolbarActions}</Box>
          )}

          {onRefresh && (
            <Tooltip title="Restablecer filtros y actualizar el listado">
              <IconButton
                aria-label="Restablecer filtros y actualizar listado"
                onClick={onRefresh}
                sx={{
                  width: 40,
                  height: 40,
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: `${shape.radiusSm}px`,
                  color: "text.secondary",
                  flex: "0 0 auto",
                }}
              >
                <RefreshOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}

          {/* BOTÓN NUEVO */}
          {createButton && <Box className="toolbar-create">{createButton}</Box>}
        </Box>
      )}

      {/* PROGRESS */}
      {!hideLinearProgress && (
        <Box sx={{ height: 4, mb: 1 }}>{loading && <LinearProgress />}</Box>
      )}

      {/* DATA GRID */}
      <DataGrid<T>
        rows={rows}
        columns={columns}
        loading={loading}
        onRowClick={onRowClick}
        paginationMode={paginationMode}
        sortingMode={paginationMode}
        pageSizeOptions={[10, 20, 50, 100]}
        density={density}
        aria-label={ariaLabel}
        columnVisibilityModel={columnVisibilityModel}
        slots={{ noRowsOverlay }}
        localeText={dataGridEsES.components.MuiDataGrid.defaultProps.localeText}
        disableRowSelectionOnClick={disableRowSelectionOnClick}
        autoHeight
        sx={{
          border: "none",
          minHeight,
          borderRadius: `${shape.radiusSm}px`,
          backgroundColor: "background.paper",

          "& .MuiDataGrid-columnHeaders": {
            borderRadius: `${shape.radiusSm}px`,
            backgroundColor: "grey.50",
            borderBottom: "1px solid",
            borderColor: "divider",
          },

          "& .MuiDataGrid-cell": {
            display: "flex",
            alignItems: "center",
          },

          "& .MuiDataGrid-cell--withRenderer": {
            overflow: "visible",
          },

          "& .MuiDataGrid-row:hover": {
            backgroundColor: "action.hover",
          },

          "& .MuiDataGrid-row.Mui-selected": {
            backgroundColor: "action.selected",
          },

          "& .MuiDataGrid-row.Mui-selected:hover": {
            backgroundColor: "action.selected",
          },

          "& .MuiDataGrid-footerContainer": {
            borderTop: "1px solid",
            borderColor: "divider",
            backgroundColor: "grey.50",
          },
        }}
        {...serverProps}
      />
    </Paper>
  );
}
