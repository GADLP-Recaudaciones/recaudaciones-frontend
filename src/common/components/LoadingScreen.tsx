import { Box, CircularProgress, Paper, Stack, Typography } from "@mui/material";

export default function LoadingScreen() {
  return (
    <Box
      component="main"
      role="status"
      aria-label="Cargando contenido"
      sx={{
        display: "grid",
        placeItems: "center",
        minHeight: "100vh",
        p: 2,
        bgcolor: "background.default",
      }}
    >
      <Paper sx={{ p: 4, borderRadius: 2, minWidth: 260 }}>
        <Stack spacing={1.5} sx={{ alignItems: "center" }}>
          <CircularProgress size={28} />
          <Typography variant="body2" color="text.secondary">
            Cargando información…
          </Typography>
        </Stack>
      </Paper>
    </Box>
  );
}
