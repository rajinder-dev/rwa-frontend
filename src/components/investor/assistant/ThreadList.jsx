import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
} from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { deleteThread, listThreads } from "./assistantApi";

const PAGE_SIZE = 20;

const formatDate = (iso) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

export default function ThreadList({ activeId, onSelect, onDeleted }) {
  const [threads, setThreads] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmId, setConfirmId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const load = useCallback(async (offset) => {
    setLoading(true);
    setError("");
    try {
      const page = await listThreads({ limit: PAGE_SIZE, offset });
      setThreads((prev) => {
        const kept = offset ? prev : [];
        const seen = new Set(kept.map((t) => t.thread_id));
        return [...kept, ...page.filter((t) => !seen.has(t.thread_id))];
      });
      setHasMore(page.length === PAGE_SIZE);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(0);
  }, [load]);

  const remove = async (id) => {
    setDeletingId(id);
    setError("");
    try {
      await deleteThread(id);
      setThreads((prev) => prev.filter((t) => t.thread_id !== id));
      onDeleted(id);
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
      setConfirmId(null);
    }
  };

  return (
    <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", p: 1 }}>
      {error && (
        <Alert
          severity="error"
          sx={{ m: 1, fontSize: 13 }}
          action={
            <Button color="inherit" size="small" onClick={() => load(0)}>
              Reload
            </Button>
          }
        >
          {error}
        </Alert>
      )}
      {!loading && !error && !threads.length && (
        <Typography fontSize={14} color="text.secondary" sx={{ p: 2 }}>
          Your conversations will be listed here.
        </Typography>
      )}
      <List disablePadding>
        {threads.map((t) => {
          const title = t.title || "Untitled conversation";
          const confirming = confirmId === t.thread_id;
          return (
            <ListItem
              key={t.thread_id}
              disablePadding
              secondaryAction={
                confirming ? (
                  <>
                    <Button
                      size="small"
                      color="error"
                      disabled={deletingId === t.thread_id}
                      onClick={() => remove(t.thread_id)}
                    >
                      Delete
                    </Button>
                    <Button size="small" color="inherit" onClick={() => setConfirmId(null)}>
                      Keep
                    </Button>
                  </>
                ) : (
                  <IconButton
                    edge="end"
                    size="small"
                    aria-label={`Delete conversation: ${title}`}
                    onClick={() => setConfirmId(t.thread_id)}
                  >
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                )
              }
            >
              <ListItemButton
                selected={t.thread_id === activeId}
                onClick={() => onSelect(t.thread_id)}
                sx={{ borderRadius: "8px", "&&": { pr: confirming ? 18 : 6 } }}
              >
                <ListItemText
                  primary={title}
                  secondary={formatDate(t.updated_at)}
                  slotProps={{
                    primary: { noWrap: true, fontSize: 14, fontWeight: 500 },
                    secondary: { fontSize: 12 },
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", p: 2 }}>
          <CircularProgress size={22} />
        </Box>
      )}
      {!loading && hasMore && (
        <Button fullWidth size="small" onClick={() => load(threads.length)}>
          Load more
        </Button>
      )}
    </Box>
  );
}
