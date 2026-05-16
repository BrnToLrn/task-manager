import { useEffect, useState } from "react";
import api from "../../api/axios";

import {
  Typography,
  Avatar,
  Box,
  Chip,
  Drawer,
  TextField,
  InputAdornment,
  Skeleton,
  Stack,
  Divider,
  alpha,
  Paper,
  IconButton,
  Tooltip,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

const BASE_URL = import.meta.env.VITE_API_BASE || "http://localhost:8000";

export default function AdminEmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [query, setQuery] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const buildAvatarUrl = (avatar) => {
    if (!avatar) return null;
    if (avatar.startsWith("http")) return avatar;
    if (avatar.startsWith("/")) return `${BASE_URL}${avatar}`;
    return `${BASE_URL}/storage/${avatar}`;
  };

  const normalizeEmployee = (emp) => ({
    ...emp,
    avatar_url: buildAvatarUrl(emp.avatar_url || emp.avatar || emp.profile_picture || null),
  });

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const res = await api.get("/users");
      const cleaned = res.data.map(normalizeEmployee);

      const enriched = await Promise.all(
        cleaned.map(async (emp) => {
          if (emp.avatar_url) return emp;
          try {
            const prof = await api.get(`/profile/${emp.id}`);
            return normalizeEmployee({ ...emp, ...prof.data });
          } catch (err) {
            return emp;
          }
        })
      );
      setEmployees(enriched);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleOpen = async (employee) => {
    const res = await api.get(`/profile/${employee.id}`);
    setSelectedEmployee(normalizeEmployee(res.data));
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedEmployee(null);
  };

  const getStatusBadge = (status) => {
    const base = { px: 1, py: 0.2, borderRadius: 1, fontSize: 10, fontWeight: 700 };
    switch (status) {
      case "completed":
        return { label: "DONE", sx: { ...base, bgcolor: "#dcfce7", color: "#166534" } };
      case "in progress":
      case "in_progress":
        return { label: "WORKING", sx: { ...base, bgcolor: "#e0f2fe", color: "#075985" } };
      default:
        return { label: "QUEUED", sx: { ...base, bgcolor: "#fef3c7", color: "#92400e" } };
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 6 }, bgcolor: "#f8fafc", minHeight: "100vh" }}>
      <Box sx={{ maxWidth: "1000px", mx: "auto" }}>
        
        {/* INLINE HEADER SECTION */}
        <Paper 
          elevation={0}
          sx={{ 
            p: 3, 
            mb: 4, 
            borderRadius: 4, 
            bgcolor: "transparent",
            borderBottom: "1px solid #e2e8f0" 
          }}
        >
          <Stack 
            direction={{ xs: "column", sm: "row" }} 
            justifyContent="space-between" 
            alignItems={{ xs: "flex-start", sm: "center" }} 
            spacing={2}
          >
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 900, color: "#064e3b", letterSpacing: "-1.5px" }}>
                Directory
              </Typography>
              <Typography variant="caption" sx={{ color: "#94a3b8", fontWeight: 700, textTransform: "uppercase", letterSpacing: "1px" }}>
                Manage Team Access
              </Typography>
            </Box>

            <TextField
              placeholder="Search members..."
              size="small"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: "#10b981", fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                width: { xs: "100%", sm: 320 },
                "& .MuiOutlinedInput-root": {
                  bgcolor: "white",
                  borderRadius: "12px",
                  transition: "0.3s",
                  "& fieldset": { borderColor: "#e2e8f0" },
                  "&:hover fieldset": { borderColor: "#10b981" },
                  "&.Mui-focused fieldset": { borderWidth: "2px", borderColor: "#10b981" },
                },
              }}
            />
          </Stack>
        </Paper>

        {/* DATA LIST */}
        <Stack spacing={1.5}>
          {loading ? (
            Array.from(new Array(5)).map((_, i) => (
              <Skeleton key={i} variant="rounded" height={72} sx={{ borderRadius: 3, bgcolor: "white" }} />
            ))
          ) : (
            employees
              .filter((emp) => {
                const q = query.toLowerCase();
                return (emp.name || "").toLowerCase().includes(q) || (emp.email || "").toLowerCase().includes(q);
              })
              .map((emp) => (
                <Paper
                  key={emp.id}
                  elevation={0}
                  sx={{
                    p: 2,
                    borderRadius: 3,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    border: "1px solid #f1f5f9",
                    transition: "all 0.2s ease-in-out",
                    "&:hover": {
                      borderColor: "#10b981",
                      boxShadow: "0 4px 12px rgba(16, 185, 129, 0.08)",
                      bgcolor: "white",
                    },
                  }}
                >
                  <Stack direction="row" spacing={2} alignItems="center" sx={{ minWidth: 0 }}>
                    <Avatar 
                      src={emp.avatar_url || undefined} 
                      sx={{ 
                        width: 44, 
                        height: 44, 
                        bgcolor: alpha("#10b981", 0.1), 
                        color: "#10b981",
                        fontWeight: 800,
                        fontSize: "0.9rem" 
                      }}
                    >
                      {emp.name?.charAt(0)}
                    </Avatar>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ fontWeight: 700, color: "#1e293b", fontSize: "0.95rem", lineHeight: 1.2 }}>
                        {emp.name}
                      </Typography>
                      <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 500 }}>
                        {emp.email}
                      </Typography>
                    </Box>
                  </Stack>

                  <Tooltip title="Details">
                    <IconButton 
                      onClick={() => handleOpen(emp)}
                      size="small"
                      sx={{ 
                        color: "#94a3b8", 
                        "&:hover": { color: "#10b981", bgcolor: alpha("#10b981", 0.05) } 
                      }}
                    >
                      <OpenInNewIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Paper>
              ))
          )}
        </Stack>

        {/* DETAIL DRAWER */}
        <Drawer 
          anchor="right" 
          open={open} 
          onClose={handleClose} 
          PaperProps={{ 
            sx: { 
              width: { xs: "100%", sm: 400 }, 
              border: "none",
              boxShadow: "-10px 0 30px rgba(0,0,0,0.05)" 
            } 
          }}
        >
          {selectedEmployee && (
            <Box sx={{ p: 4 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 4 }}>
                <Typography variant="h6" sx={{ fontWeight: 800, color: "#0f172a" }}>Profile Insights</Typography>
                <IconButton onClick={handleClose} size="small"><InfoOutlinedIcon fontSize="small" /></IconButton>
              </Stack>

              <Box sx={{ textAlign: "center", mb: 4 }}>
                <Avatar
                  src={selectedEmployee.avatar_url || undefined}
                  sx={{ width: 90, height: 90, mx: "auto", mb: 2, border: "4px solid #f0fdf4" }}
                >
                  {selectedEmployee.name?.charAt(0)}
                </Avatar>
                <Typography variant="h5" sx={{ fontWeight: 900 }}>{selectedEmployee.name}</Typography>
                <Chip 
                  label={selectedEmployee.role || "Member"} 
                  size="small" 
                  sx={{ mt: 1, fontWeight: 700, bgcolor: "#10b981", color: "white" }} 
                />
              </Box>

              <Divider sx={{ my: 3, borderStyle: "dashed" }} />

              <Stack direction="row" spacing={2} sx={{ mb: 4 }}>
                {[
                  { label: "Total", value: selectedEmployee.task_count, color: "#64748b" },
                  { label: "Pending", value: selectedEmployee.pending_count, color: "#f59e0b" },
                  { label: "Done", value: selectedEmployee.completed_count, color: "#10b981" }
                ].map((stat) => (
                  <Box key={stat.label} sx={{ flex: 1, textAlign: "center", p: 1.5, bgcolor: "#f8fafc", borderRadius: 3 }}>
                    <Typography variant="h6" sx={{ fontWeight: 900, color: stat.color }}>{stat.value || 0}</Typography>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: "#94a3b8" }}>{stat.label}</Typography>
                  </Box>
                ))}
              </Stack>

              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#475569", mb: 2 }}>Recent Tasks</Typography>
              <Stack spacing={1}>
                {selectedEmployee.tasks?.length > 0 ? (
                  selectedEmployee.tasks.map((task) => (
                    <Paper key={task.id} elevation={0} sx={{ p: 2, bgcolor: "#f8fafc", borderRadius: 2, border: "1px solid #f1f5f9" }}>
                      <Typography variant="body2" sx={{ fontWeight: 700, mb: 1 }}>{task.title}</Typography>
                      <Chip {...getStatusBadge(task.status)} />
                    </Paper>
                  ))
                ) : (
                  <Typography variant="body2" sx={{ color: "#94a3b8", fontStyle: "italic" }}>No active assignments.</Typography>
                )}
              </Stack>
            </Box>
          )}
        </Drawer>

      </Box>
    </Box>
  );
}