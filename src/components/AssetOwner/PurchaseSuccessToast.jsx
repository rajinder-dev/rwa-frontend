import React from "react";
import { Box, Typography, Paper } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

export default function PurchaseSuccessToast({ open }) {
  if (!open) return null;

  return (
    <Paper
      sx={{
        position: "fixed",
        top: 20,
        right: 20,
        p: 2.5,
        bgcolor: "#022c22",
        borderRadius: 2,
        color: "white",
        width: 340,
        zIndex: 9999,
      }}
    >
      <Typography sx={{ fontWeight: 700, mb: 1 }}>
        Purchase Successful!
      </Typography>

      <Box sx={{ display: "flex", gap: 1 }}>
        <CheckCircleIcon sx={{ color: "#22c55e" }} />

        <Typography sx={{ fontSize: 14 }}>
          Your funds (AED 5,000) are now held in escrow.
          <br />
          You'll receive your Property Token Ownership Certificate soon.
        </Typography>
      </Box>
    </Paper>
  );
}
