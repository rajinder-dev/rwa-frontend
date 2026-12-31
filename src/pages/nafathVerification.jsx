import React from "react";
import {
  Box,
  Button,
  Card,
  Stack,
  Typography,
  styled,
} from "@mui/material";
import { useNavigate, useLocation } from "react-router-dom";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import ArrowForwardIosRoundedIcon from "@mui/icons-material/ArrowForwardIosRounded";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import { authStorageGet } from "../utils/authStorage";

const PageWrapper = styled(Box)(({ theme }) => ({
  minHeight: "100vh",
  width: "100%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "#F3F4F6",
  padding: theme.spacing(3),
  boxSizing: "border-box",
}));

const MainCard = styled(Card)(() => ({
  width: "100%",
  maxWidth: 430,
  borderRadius: 20,
  padding: "34px 24px 28px",
  boxShadow:
    "0 8px 24px rgba(16, 24, 40, 0.08), 0 2px 6px rgba(16, 24, 40, 0.04)",
  border: "1px solid #EDEFF2",
  textAlign: "center",
  background: "#FFFFFF",
}));

const BrandWrapper = styled(Box)(() => ({
  width: 76,
  height: 40,
  borderRadius: 8,
  background: "#F7F7F8",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  margin: "0 auto 28px",
}));

const NafathMiniBadge = styled(Box)(() => ({
  background: "#2E9C9C",
  color: "#FFFFFF",
  fontWeight: 700,
  fontSize: 12,
  lineHeight: 1,
  padding: "8px 7px",
  borderRadius: 6,
  letterSpacing: "0.2px",
}));

const HighlightCard = styled(Box)(() => ({
  background: "#EAF7F0",
  border: "1px solid #A7E6BE",
  borderRadius: 16,
  padding: "30px 18px 24px",
  marginBottom: 22,
}));

const IdCard = styled(Box)(() => ({
  width: 58,
  height: 72,
  borderRadius: 12,
  background: "#FFFFFF",
  border: "1px solid #D9DEE5",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  boxShadow: "0 4px 10px rgba(16, 24, 40, 0.08)",
}));

const NafathCard = styled(Box)(() => ({
  width: 58,
  height: 64,
  borderRadius: 12,
  background: "#2E9C9C",
  color: "#FFFFFF",
  fontWeight: 800,
  fontSize: 17,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  boxShadow: "0 6px 12px rgba(16, 24, 40, 0.10)",
}));

const ContinueButton = styled(Button)(() => ({
  width: "100%",
  height: 46,
  borderRadius: 10,
  textTransform: "none",
  fontSize: 15,
  fontWeight: 700,
  background: "#08B13B",
  color: "#FFFFFF",
  boxShadow: "none",
  "&:hover": {
    background: "#079B34",
    boxShadow: "none",
  },
}));

const SkipButton = styled(Button)(() => ({
  textTransform: "none",
  fontSize: 14,
  fontWeight: 600,
  color: "#101828",
  "&:hover": {
    background: "transparent",
  },
}));

const FeatureItem = ({ text }) => (
  <Stack direction="row" spacing={1.5} alignItems="center">
    <CheckCircleRoundedIcon
      sx={{
        fontSize: 18,
        color: "#22A06B",
        backgroundColor: "#E6F7EF",
        borderRadius: "50%",
      }}
    />
    <Typography
      sx={{
        fontSize: 14,
        lineHeight: "20px",
        fontWeight: 500,
        color: "#101828",
      }}
    >
      {text}
    </Typography>
  </Stack>
);

const NafathVerification = ({ onContinue }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const userId =
    location.state?.userId ?? authStorageGet("signupUserId") ?? undefined;
  const role =
    location.state?.role ?? authStorageGet("signupRole") ?? undefined;

  const goToVaraVerification = () => {
    const state = {};
    if (userId) state.userId = userId;
    if (role) state.role = role;
    const nextPath =
      String(role || "").toLowerCase() === "investor"
        ? "/vara-verification-request-sent"
        : "/vara-verification";

    navigate(nextPath, {
      state: Object.keys(state).length ? state : undefined,
    });
  };

  const handleSkip = () => {
    goToVaraVerification();
  };

  const handleContinue = () => {
    if (onContinue) {
      onContinue(userId);
    } else {
      goToVaraVerification();
    }
  };

  return (
    <PageWrapper>
      <MainCard>
        <BrandWrapper>
          <NafathMiniBadge>نفاذ</NafathMiniBadge>
        </BrandWrapper>

        <Typography
          sx={{
            fontSize: 18,
            fontWeight: 700,
            color: "#101828",
            mb: 1.75,
          }}
        >
          Verify Your Identity with Nafath
        </Typography>

        <Typography
          sx={{
            fontSize: 14,
            lineHeight: "24px",
            color: "#667085",
            mb: 3.5,
            maxWidth: 340,
            mx: "auto",
          }}
        >
          Securely verify your Saudi national identity through the Nafath
          authentication system. You will receive a notification in your Nafath
          app to approve.
        </Typography>

        <HighlightCard>
          <Stack
            direction="row"
            spacing={2.25}
            justifyContent="center"
            alignItems="center"
            mb={2.25}
          >
            <IdCard>
              <PersonOutlineRoundedIcon
                sx={{ fontSize: 34, color: "#98A2B3" }}
              />
            </IdCard>

            <NafathCard>نفاذ</NafathCard>
          </Stack>

          <Typography
            sx={{
              fontSize: 14,
              fontWeight: 500,
              color: "#344054",
            }}
          >
            Saudi National ID + Nafath App
          </Typography>
        </HighlightCard>

        <Stack spacing={1.75} sx={{ textAlign: "left", mb: 3.25 }}>
          <FeatureItem text="Secure government-backed authentication" />
          <FeatureItem text="Fast verification in seconds" />
          <FeatureItem text="Required for compliance with Saudi regulations" />
        </Stack>

        <ContinueButton onClick={handleContinue}>
          <Stack direction="row" spacing={1.25} alignItems="center">
            <ShieldOutlinedIcon sx={{ fontSize: 18 }} />
            <span>Continue with Nafath</span>
            <ArrowForwardIosRoundedIcon sx={{ fontSize: 14 }} />
          </Stack>
        </ContinueButton>

        <SkipButton onClick={handleSkip} disableRipple sx={{ mt: 2 }}>
          Skip for now
        </SkipButton>
      </MainCard>
    </PageWrapper>
  );
};

export default NafathVerification;