import { useEffect, useState } from "react";
import api from "../../api/axios";

import {
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Modal,
  Box,
  TextField,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Avatar,
  Stack,
  Chip,
  Autocomplete,
  alpha,
  Skeleton,
  Tabs,
  Tab,
  IconButton,
  Tooltip,
} from "@mui/material";

// 🔥 FIXED ICONS
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import ViewKanbanOutlinedIcon from "@mui/icons-material/ViewKanbanOutlined";
import FormatListBulletedOutlinedIcon from "@mui/icons-material/FormatListBulletedOutlined";
import AddCircleOutlinedIcon from "@mui/icons-material/AddCircleOutlined";

const BASE_URL = import.meta.env.VITE_API_BASE || "http://localhost:8000";

export default function AdminTasksPage() {
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState(() => {
    return localStorage.getItem("adminTaskViewMode") || "list";
  });
  const [draggedTaskId, setDraggedTaskId] = useState(null);

  const [open, setOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignedUsers, setAssignedUsers] = useState([]);
  const [status, setStatus] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    localStorage.setItem("adminTaskViewMode", viewMode);
  }, [viewMode]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [taskRes, userRes] = await Promise.all([
        api.get("/tasks"),
        api.get("/users")
      ]);
      setTasks(taskRes.data);
      setEmployees(userRes.data);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const normalizeStatus = (value) => {
    if (!value) return "pending";
    if (value === "in progress") return "in_progress";
    return value;
  };

  const handleOpen = (task) => {
    setSelectedTask(task);
    setTitle(task.title);
    setDescription(task.description);
    setAssignedUsers(task.users.map((u) => u.id));
    setStatus(normalizeStatus(task.status));
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedTask(null);
  };

  const handleUpdate = async () => {
    try {
      await api.patch(`/tasks/${selectedTask.id}`, {
        title,
        description,
        users: assignedUsers,
        status,
      });
      handleClose();
      fetchData();
    } catch (err) {
      alert("Failed to update task");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure?")) return;
    try {
      await api.delete(`/tasks/${id}`);
      fetchData();
    } catch (err) {
      alert("Failed to delete task");
    }
  };

  const handleDropStatus = async (nextStatus) => {
    if (!draggedTaskId) return;
    const draggedTask = tasks.find((task) => task.id === draggedTaskId);
    if (!draggedTask || normalizeStatus(draggedTask.status) === nextStatus) {
      setDraggedTaskId(null);
      return;
    }
    try {
      const res = await api.patch(`/tasks/${draggedTaskId}/status`, { status: nextStatus });
      setTasks((prev) => prev.map((task) => (task.id === res.data.id ? res.data : task)));
    } catch (error) {
      fetchData();
    } finally {
      setDraggedTaskId(null);
    }
  };

  const getUserAvatar = (user) => {
    const raw = user?.avatar_url || user?.avatar || null;
    if (!raw) return undefined;
    return raw.startsWith("http") ? raw : `${BASE_URL}/storage/${raw}`;
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case "completed":
        return { label: "Completed", color: "#10b981", bg: "#dcfce7" };
      case "in progress":
      case "in_progress":
        return { label: "In Progress", color: "#3b82f6", bg: "#dbeafe" };
      default:
        return { label: "Pending", color: "#f59e0b", bg: "#fef3c7" };
    }
  };

  return (
    <Box sx={{ width: "100%", p: { xs: 2, md: 5 }, bgcolor: "#f8fafc", minHeight: "100vh" }}>
      <Box sx={{ maxWidth: "1200px", mx: "auto" }}>
        
        {/* HEADER */}
        <Stack direction="row" justifyContent="space-between" alignItems="flex-end" sx={{ mb: 4 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 900, color: "#0f172a", letterSpacing: "-1.5px" }}>
              Workforce
            </Typography>
            <Typography variant="body2" sx={{ color: "#64748b", fontWeight: 500 }}>
              Task distribution and monitoring
            </Typography>
          </Box>

          <Tabs 
            value={viewMode} 
            onChange={(_, val) => setViewMode(val)}
            sx={{
              bgcolor: "white", 
              borderRadius: 2, 
              p: 0.5,
              boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
              "& .MuiTabs-indicator": { bgcolor: "#10b981", height: "100%", borderRadius: 1.5, zIndex: 0, opacity: 0.1 },
              "& .MuiTab-root": { minHeight: 40, fontWeight: 700, textTransform: "none", zIndex: 1, borderRadius: 1.5, minWidth: 100 }
            }}
          >
            <Tab value="list" icon={<FormatListBulletedOutlinedIcon sx={{ fontSize: 18 }} />} label="List" iconPosition="start" />
            <Tab value="columns" icon={<ViewKanbanOutlinedIcon sx={{ fontSize: 18 }} />} label="Board" iconPosition="start" />
          </Tabs>
        </Stack>

        {viewMode === "list" ? (
          <Paper elevation={0} sx={{ borderRadius: 4, border: "1px solid #e2e8f0", overflow: "hidden" }}>
            <TableContainer>
              <Table>
                <TableHead sx={{ bgcolor: "#f1f5f9" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 800, color: "#475569" }}>TASK DETAILS</TableCell>
                    <TableCell sx={{ fontWeight: 800, color: "#475569" }}>STATUS</TableCell>
                    <TableCell sx={{ fontWeight: 800, color: "#475569" }}>TEAM</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 800, color: "#475569" }}>ACTIONS</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    Array.from(new Array(5)).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={4}><Skeleton variant="text" height={40} /></TableCell>
                      </TableRow>
                    ))
                  ) : (
                    tasks.map((task) => (
                      <TableRow key={task.id} sx={{ "&:hover": { bgcolor: "#f8fafc" } }}>
                        <TableCell>
                          <Typography sx={{ fontWeight: 700, color: "#1e293b" }}>{task.title}</Typography>
                          <Typography variant="caption" sx={{ color: "#94a3b8" }}>Created by {task.creator?.name}</Typography>
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={getStatusConfig(task.status).label} 
                            size="small" 
                            sx={{ fontWeight: 800, bgcolor: getStatusConfig(task.status).bg, color: getStatusConfig(task.status).color, fontSize: 10 }} 
                          />
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={-0.8}>
                            {task.users.map((u) => (
                              <Tooltip title={u.name} key={u.id}>
                                <Avatar 
                                  src={getUserAvatar(u)} 
                                  sx={{ width: 28, height: 28, border: "2px solid white", bgcolor: "#10b981", fontSize: 12 }}
                                >
                                  {u.name?.charAt(0)}
                                </Avatar>
                              </Tooltip>
                            ))}
                          </Stack>
                        </TableCell>
                        <TableCell align="right">
                          <IconButton onClick={() => handleOpen(task)} size="small" sx={{ color: "#64748b" }}><EditOutlinedIcon fontSize="small" /></IconButton>
                          <IconButton onClick={() => handleDelete(task.id)} size="small" sx={{ color: "#ef4444" }}><DeleteOutlinedIcon fontSize="small" /></IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        ) : (
          <Box sx={{ display: "flex", gap: 3, overflowX: "auto", pb: 2 }}>
            {[{ s: "pending", l: "Pending" }, { s: "in_progress", l: "In Progress" }, { s: "completed", l: "Completed" }].map((col) => (
              <Box 
                key={col.s} 
                onDragOver={(e) => e.preventDefault()} 
                onDrop={() => handleDropStatus(col.s)}
                sx={{ minWidth: 320, flex: 1, bgcolor: "#f1f5f9", p: 2, borderRadius: 4, minHeight: '60vh' }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2, px: 1 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 900, color: "#475569", textTransform: "uppercase", letterSpacing: 1 }}>{col.l}</Typography>
                  <Chip label={tasks.filter(t => normalizeStatus(t.status) === col.s).length} size="small" sx={{ height: 20, fontSize: 10, fontWeight: 900, bgcolor: 'white' }} />
                </Stack>

                <Stack spacing={2}>
                  {tasks.filter(t => normalizeStatus(t.status) === col.s).map(task => (
                    <Paper
                      key={task.id}
                      draggable
                      onDragStart={() => setDraggedTaskId(task.id)}
                      onDragEnd={() => setDraggedTaskId(null)}
                      elevation={0}
                      sx={{
                        p: 2, borderRadius: 3, cursor: "grab", border: "1px solid #e2e8f0",
                        "&:hover": { borderColor: "#10b981", transform: "translateY(-2px)", boxShadow: '0 4px 12px rgba(0,0,0,0.05)' },
                        transition: "0.2s"
                      }}
                    >
                      <Typography sx={{ fontWeight: 800, mb: 1, fontSize: "0.85rem", color: '#1e293b' }}>{task.title}</Typography>
                      <Typography variant="caption" sx={{ color: "#64748b", display: "block", mb: 2, lineHeight: 1.3 }}>{task.description}</Typography>
                      
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Stack direction="row" spacing={-0.5}>
                          {task.users.slice(0, 3).map(u => (
                            <Avatar key={u.id} src={getUserAvatar(u)} sx={{ width: 22, height: 22, border: "1.5px solid white", fontSize: 10, bgcolor: '#10b981' }}>{u.name?.charAt(0)}</Avatar>
                          ))}
                        </Stack>
                        <IconButton onClick={() => handleOpen(task)} size="small"><EditOutlinedIcon sx={{ fontSize: 16 }} /></IconButton>
                      </Stack>
                    </Paper>
                  ))}
                </Stack>
              </Box>
            ))}
          </Box>
        )}

        {/* MODAL */}
        <Modal open={open} onClose={handleClose}>
          <Box sx={{ 
            position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", 
            width: { xs: "90%", sm: 450 }, bgcolor: "white", borderRadius: 6, p: 4, outline: "none",
            boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)" 
          }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 3 }}>
              <AddCircleOutlinedIcon sx={{ color: "#10b981" }} />
              <Typography variant="h6" sx={{ fontWeight: 900 }}>Edit Task</Typography>
            </Stack>

            <Stack spacing={2.5}>
              <TextField fullWidth label="Title" variant="outlined" value={title} onChange={(e) => setTitle(e.target.value)} />
              <TextField fullWidth multiline rows={2} label="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
              
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select value={status} label="Status" onChange={(e) => setStatus(e.target.value)}>
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="in_progress">In Progress</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                </Select>
              </FormControl>

              <Autocomplete
                multiple
                options={employees}
                getOptionLabel={(o) => o.name || ""}
                value={employees.filter((u) => assignedUsers.includes(u.id))}
                onChange={(_, v) => setAssignedUsers(v.map((x) => x.id))}
                renderInput={(params) => <TextField {...params} label="Assignees" />}
                renderTags={(value, getTagProps) => value.map((option, index) => (
                  <Chip label={option.name} size="small" {...getTagProps({ index })} sx={{ bgcolor: alpha("#10b981", 0.1), color: "#10b981", fontWeight: 700 }} />
                ))}
              />

              <Button 
                fullWidth variant="contained" onClick={handleUpdate}
                sx={{ py: 1.5, mt: 2, borderRadius: 2, fontWeight: 800, bgcolor: "#10b981", "&:hover": { bgcolor: "#059669" }, textTransform: 'none' }}
              >
                Save Changes
              </Button>
            </Stack>
          </Box>
        </Modal>

      </Box>
    </Box>
  );
}