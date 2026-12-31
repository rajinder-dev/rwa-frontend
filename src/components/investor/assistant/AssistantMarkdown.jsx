import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Box, Link } from "@mui/material";

const PLUGINS = [remarkGfm];
/** Replies can quote listing text written by other users, so remote images are never loaded. */
const DISALLOWED = ["img"];

const COMPONENTS = {
  a: ({ href, children }) => (
    <Link href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </Link>
  ),
  table: ({ children }) => (
    <Box sx={{ overflowX: "auto", my: 1, border: 1, borderColor: "divider", borderRadius: "8px" }}>
      <table>{children}</table>
    </Box>
  ),
};

const sx = {
  fontSize: 14,
  lineHeight: 1.55,
  color: "text.primary",
  overflowWrap: "anywhere",
  "& > :first-of-type": { mt: 0 },
  "& > :last-child": { mb: 0 },
  "& p": { my: 1 },
  "& ul, & ol": { my: 1, pl: 2.5 },
  "& li": { my: 0.25 },
  "& h1, & h2, & h3, & h4": { fontSize: 15, fontWeight: 700, mt: 2, mb: 0.75 },
  "& code": { fontSize: 13, bgcolor: "background.default", px: 0.5, borderRadius: "4px" },
  "& pre": { overflowX: "auto" },
  "& table": { borderCollapse: "collapse", width: "100%", fontSize: 13, overflowWrap: "normal" },
  "& th, & td": {
    textAlign: "left",
    px: 1.25,
    py: 0.75,
    borderBottom: 1,
    borderColor: "divider",
    fontVariantNumeric: "tabular-nums",
  },
  "& th": { bgcolor: "table.headBg", fontWeight: 600, whiteSpace: "nowrap" },
  "& td": { minWidth: 72 },
  "& tr:last-child td": { borderBottom: 0 },
};

function AssistantMarkdown({ children }) {
  return (
    <Box sx={sx}>
      <ReactMarkdown remarkPlugins={PLUGINS} components={COMPONENTS} disallowedElements={DISALLOWED}>
        {children}
      </ReactMarkdown>
    </Box>
  );
}

export default React.memo(AssistantMarkdown);
