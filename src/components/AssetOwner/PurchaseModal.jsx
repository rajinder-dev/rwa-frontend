import React, { useState } from "react";
import {
  Box,
  Button,
  Modal,
  Typography,
  Stack,
  TextField,
  Paper,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

export default function PurchaseModal({ open, onClose, onSuccess }) {
  const [step, setStep] = useState(1);
  const [tokens, setTokens] = useState(4);
  const pricePerToken = 500; // sample
  const total = tokens * pricePerToken;

  const handleNext = () => setStep(step + 1);
  const handleBack = () => setStep(step - 1);

  const handleConfirm = () => {
    onClose();
    onSuccess(); // fire success toast
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box
        sx={{
          width: 550,
          bgcolor: "white",
          p: 4,
          borderRadius: 4,
          mx: "auto",
          mt: 8,
        }}
      >
        {/* Close Button */}
        <Stack direction="row" justifyContent="flex-end">
          <CloseIcon sx={{ cursor: "pointer" }} onClick={onClose} />
        </Stack>

        {/* STEP INDICATOR */}
        <Stack direction="row" spacing={2} sx={{ mb: 4 }}>
          {[1, 2, 3].map((s) => (
            <Box
              key={s}
              sx={{
                flex: 1,
                height: 6,
                bgcolor: step >= s ? "#0ea5e9" : "#e2e8f0",
                borderRadius: 3,
              }}
            />
          ))}
        </Stack>

        {/* STEP CONTENT */}
        {step === 1 && (
          <>
            <Typography sx={{ mb: 3, fontWeight: 600 }}>
              How many tokens would you like to buy?
            </Typography>

            <Paper
              elevation={0}
              sx={{ p: 2, border: "1px solid #cbd5e1", borderRadius: 2 }}
            >
              <Typography sx={{ fontWeight: 600, mb: 1 }}>
                Number of Tokens
              </Typography>

              <TextField
                type="number"
                value={tokens}
                onChange={(e) => setTokens(Number(e.target.value))}
                fullWidth
              />

              <Typography sx={{ fontSize: 13, mt: 1 }}>
                Minimum: 4 tokens · Available: 270 tokens
              </Typography>

              <Typography
                sx={{
                  mt: 3,
                  fontWeight: 700,
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <span>Total Investment</span>
                <span>AED {total.toLocaleString()}</span>
              </Typography>
            </Paper>

            <Button
              fullWidth
              sx={{
                mt: 4,
                py: 1.3,
                borderRadius: 2,
                color: "white",
                background: "linear-gradient(90deg,#0ea5e9,#10b981)",
              }}
              onClick={handleNext}
            >
              Continue to Payment →
            </Button>
          </>
        )}

        {step === 2 && (
          <>
            <Typography sx={{ mb: 3, fontWeight: 600 }}>
              Select Payment Method
            </Typography>

            <Paper
              onClick={handleNext}
              sx={{
                p: 2,
                mb: 2,
                borderRadius: 2,
                cursor: "pointer",
                border: "1px solid #cbd5e1",
              }}
            >
              <Typography sx={{ fontWeight: 600 }}>
                AED Bank Transfer
              </Typography>
              <Typography sx={{ fontSize: 13 }}>
                Pay via UAE bank transfer
              </Typography>
            </Paper>

            <Paper
              onClick={handleNext}
              sx={{
                p: 2,
                mb: 2,
                borderRadius: 2,
                cursor: "pointer",
                border: "1px solid #cbd5e1",
              }}
            >
              <Typography sx={{ fontWeight: 600 }}>
                Credit/Debit Card
              </Typography>
              <Typography sx={{ fontSize: 13 }}>
                Pay with Visa or Mastercard
              </Typography>
            </Paper>

            <Stack
              direction="row"
              justifyContent="space-between"
              sx={{ mt: 2 }}
            >
              <Button onClick={handleBack}>Back</Button>
            </Stack>
          </>
        )}

        {step === 3 && (
          <>
            <Typography sx={{ mb: 3, fontWeight: 600 }}>
              Confirm Your Investment
            </Typography>

            <Paper
              elevation={0}
              sx={{
                p: 3,
                bgcolor: "#e0faff",
                borderRadius: 3,
                border: "1px solid #bae6fd",
                mb: 3,
              }}
            >
              <InfoRow label="Property" value="Marina Heights Tower" />
              <InfoRow label="Tokens" value={`${tokens} tokens`} />
              <InfoRow label="Price per Token" value={`AED ${pricePerToken}`} />
              <InfoRow label="Payment Method" value="Bank Transfer" />
              <InfoRow label="Total Amount" value={`AED ${total}`} highlight />
            </Paper>

            <Stack direction="row" justifyContent="space-between">
              <Button onClick={handleBack}>Back</Button>

              <Button
                sx={{
                  px: 4,
                  borderRadius: 2,
                  color: "white",
                  background: "linear-gradient(90deg,#0ea5e9,#10b981)",
                }}
                onClick={handleConfirm}
              >
                Confirm Purchase ✓
              </Button>
            </Stack>
          </>
        )}
      </Box>
    </Modal>
  );
}

function InfoRow({ label, value, highlight }) {
  return (
    <Box sx={{ mb: 1 }}>
      <Typography sx={{ fontSize: 14 }}>
        <b>{label}:</b>{" "}
        <span style={{ color: highlight ? "#0f172a" : "#475569" }}>
          {value}
        </span>
      </Typography>
    </Box>
  );
}
