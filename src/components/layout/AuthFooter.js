import React from "react";
import { Stack, Typography } from "@mui/material";
import LockIcon from "@mui/icons-material/Lock";
import PublicIcon from "@mui/icons-material/Public";

const AuthFooter = () => (
  <Stack direction="row" spacing={2} sx={{ mt: 4, opacity: 0.8 }}>
    <Stack direction="row" alignItems="center" spacing={0.5}>
      <LockIcon fontSize="small" />
      <Typography variant="caption">Secure & Encrypted</Typography>
    </Stack>
    <Stack direction="row" alignItems="center" spacing={0.5}>
      <PublicIcon fontSize="small" />
      <Typography variant="caption">Globally Compliant</Typography>
    </Stack>
  </Stack>
);

export default AuthFooter;
