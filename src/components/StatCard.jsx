import React from "react";
import { Paper, Box, Typography, Tooltip } from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

export default function StatCard({ icon, title, value, sub }) {
  return (
    <Paper elevation={0} sx={{ p: 2.5, borderRadius: 3 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: 2,
            display: "grid",
            placeItems: "center",
            bgcolor: "rgba(79,70,229,0.08)",
            border: "1px solid rgba(79,70,229,0.18)",
          }}
        >
          {icon}
        </Box>
        <Tooltip title="More info">
          <InfoOutlinedIcon fontSize="small" sx={{ color: "text.secondary" }} />
        </Tooltip>
      </Box>
      <Typography color="text.secondary" sx={{ mb: 0.5 }}>
        {title}
      </Typography>
      <Typography variant="h6" fontWeight={800} sx={{ letterSpacing: 0.2 }}>
        {value}
      </Typography>
      {sub ? (
        <Typography variant="body2" color="text.secondary">
          {sub}
        </Typography>
      ) : null}
    </Paper>
  );
}
