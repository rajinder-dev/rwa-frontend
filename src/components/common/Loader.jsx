import { Box, CircularProgress } from "@mui/material";

/**
 * Common full-screen loader shown while a page/chunk is loading.
 * Use as a <Suspense> fallback or anywhere a page is waiting on data.
 *
 * @param {boolean} [fullScreen=true] - Cover the whole viewport. Set false to fill the parent container.
 * @param {number}  [size=48]         - Spinner diameter in px.
 */
export default function Loader({ fullScreen = true, size = 48 }) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        minHeight: fullScreen ? "100vh" : "200px",
        ...(fullScreen && {
          position: "fixed",
          inset: 0,
          zIndex: (theme) => theme.zIndex.modal + 1,
        }),
        backgroundColor: "background.default",
      }}
    >
      <CircularProgress size={size} sx={{ color: "primary.main" }} />
    </Box>
  );
}
