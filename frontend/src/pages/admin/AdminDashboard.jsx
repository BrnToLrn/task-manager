import { useEffect, useState } from "react";
import api from "../../api/axios";

import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Paper,
  Button,
  TextField,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Stack,
  alpha,
} from "@mui/material";

import AssignmentIcon from "@mui/icons-material/Assignment";
import GroupIcon from "@mui/icons-material/Group";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PendingActionsIcon from "@mui/icons-material/PendingActions";

export default function AdminDashboard() {
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedUsers, setSelectedUsers] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const tasksRes = await api.get("/tasks");
      const employeesRes = await api.get("/employees");
      setTasks(tasksRes.data);
      setEmployees(employeesRes.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async () => {
    try {
      await api.post("/tasks", {
        title,
        description,
        users: selectedUsers,
      });
      setTitle("");
      setDescription("");
      setSelectedUsers([]);
      fetchData();
    } catch (err) {
      console.log(err);
      alert("Failed to create task");
    }
  };

  const completedTasks = tasks.filter(t => t.status === "completed").length;
  const pendingTasks = tasks.filter(t => t.status !== "completed").length;

  const getStatusBadge = (status) => {
    const base = { display: "inline-block", px: 2, py: 0.5, borderRadius: 2, fontSize: 12, fontWeight: "bold" };
    switch (status) {
      case "completed": return { label: "Completed", sx: { ...base, backgroundColor: "#d1fae5", color: "#065f46" } };
      case "in progress":
      case "in_progress": return { label: "In Progress", sx: { ...base, backgroundColor: "#ecfdf5", color: "#047857" } };
      default: return { label: "Pending", sx: { ...base, backgroundColor: "#fef3c7", color: "#92400e" } };
    }
  };

  // Updated card colors to follow the Emerald theme
  const cards = [
    { title: "Total Tasks", value: tasks.length, icon: <AssignmentIcon />, color: "#10b981" },
    { title: "Employees", value: employees.length, icon: <GroupIcon />, color: "#059669" },
    { title: "Completed", value: completedTasks, icon: <CheckCircleIcon />, color: "#10b981" },
    { title: "Pending", value: pendingTasks, icon: <PendingActionsIcon />, color: "#f59e0b" },
  ];

  const BASE_URL = import.meta.env.VITE_API_BASE || "http://localhost:8000";

  const getUserAvatar = (user) => {
    const raw = user?.avatar_url || user?.avatar || null;
    if (!raw) return undefined;
    return raw.startsWith("http") ? raw : `${BASE_URL}/storage/${raw}`;
  };

  const renderAssignedUsers = (users) => (
    <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
      {users?.length ? (
        users.map((member) => (
          <Stack key={member.id} direction="row" spacing={0.75} alignItems="center">
            <Avatar src={getUserAvatar(member)} sx={{ width: 24, height: 24 }}>{member.name?.charAt(0)}</Avatar>
            <Typography variant="body2">{member.name}</Typography>
          </Stack>
        ))
      ) : (
        <Typography variant="body2" color="text.secondary">—</Typography>
      )}
    </Stack>
  );

  if (loading) return <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "70vh" }}><CircularProgress color="success" /></Box>;

  return (
    <Box sx={{ width: "100%", p: { xs: 2, md: 4 }, background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)", minHeight: "100vh" }}>
      <Box sx={{ maxWidth: "1200px", mx: "auto", width: "100%" }}>

        {/* HEADER */}
        <Box sx={{ mb: 5 }}>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5, color: "#1e293b" }}>Admin Dashboard</Typography>
          <Typography color="text.secondary" variant="body2">Manage tasks and employees efficiently.</Typography>
        </Box>

        {/* STATS CARDS */}
        <Grid container spacing={3} sx={{ mb: 5, width: "calc(100% + 24px)", ml: -1.5 }}>
          {cards.map((card, i) => (
            <Grid item xs={12} sm={6} md={3} key={i}>
              <Card sx={{ borderRadius: 3, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", height: "100%", transition: "all 0.3s ease", "&:hover": { transform: "translateY(-4px)" } }}>
                <CardContent sx={{ p: 3, display: "flex", alignItems: "center", justifyContent: "center", minHeight: "120px" }}>
                  <Stack direction="row" spacing={2} alignItems="center" justifyContent="center" sx={{ width: "100%" }}>
                    <Box>
                      <Typography variant="body2" sx={{ color: "#64748b", fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>{card.title}</Typography>
                      <Typography variant="h3" sx={{ fontWeight: 700, mt: 0.5, color: "#1e293b" }}>{card.value}</Typography>
                    </Box>
                    <Avatar variant="rounded" sx={{ bgcolor: alpha(card.color, 0.1), color: card.color, width: 56, height: 56, borderRadius: 2.5, "& .MuiSvgIcon-root": { fontSize: 32 } }}>
                      {card.icon}
                    </Avatar>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* CREATE TASK - THEME APPLIED */}
        <Paper sx={{ p: 4, borderRadius: 3, mb: 4, boxShadow: "0 10px 30px rgba(0,0,0,0.04)" }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, color: "#1e293b" }}>Create New Task</Typography>
            <Button 
              variant="contained" 
              onClick={handleCreateTask} 
              sx={{ 
                borderRadius: 2, 
                textTransform: "none", 
                fontWeight: 600, 
                px: 3, 
                py: 1,
                background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                boxShadow: "0 4px 12px rgba(16, 185, 129, 0.2)",
                "&:hover": { background: "linear-gradient(135deg, #059669 0%, #047857 100%)" }
              }}
            >
              Create Task
            </Button>
          </Box>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField 
                fullWidth 
                label="Title" 
                value={title} 
                onChange={(e) => setTitle(e.target.value)}
                sx={{ "& .MuiOutlinedInput-root": { "&.Mui-focused fieldset": { borderColor: "#10b981" } }, "& .MuiInputLabel-root.Mui-focused": { color: "#10b981" } }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField 
                fullWidth 
                label="Description" 
                value={description} 
                onChange={(e) => setDescription(e.target.value)} 
                sx={{ "& .MuiOutlinedInput-root": { "&.Mui-focused fieldset": { borderColor: "#10b981" } }, "& .MuiInputLabel-root.Mui-focused": { color: "#10b981" } }}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth sx={{ "& .MuiOutlinedInput-root": { "&.Mui-focused fieldset": { borderColor: "#10b981" } }, "& .MuiInputLabel-root.Mui-focused": { color: "#10b981" } }}>
                <InputLabel id="assign-employees-label" shrink>Assign Employees</InputLabel>
                <Select
                  labelId="assign-employees-label"
                  multiple
                  displayEmpty
                  value={selectedUsers}
                  onChange={(e) => setSelectedUsers(e.target.value)}
                  label="Assign Employees"
                  renderValue={(selected) => selected.length === 0 ? "Select employees" : employees.filter((u) => selected.includes(u.id)).map((u) => u.name).join(", ")}
                >
                  {employees.map((user) => (
                    <MenuItem key={user.id} value={user.id}>{user.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Paper>

        {/* TASK TABLE */}
        <Paper sx={{ borderRadius: 3, boxShadow: "0 10px 30px rgba(0,0,0,0.04)", overflow: "hidden" }}>
          <Box sx={{ p: 3, background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
            <Typography variant="h6" sx={{ fontWeight: 700, color: "#1e293b" }}>Recent Tasks</Typography>
          </Box>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "#f1f5f9" }}>
                  <TableCell sx={{ fontWeight: 600 }}>Title</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Assigned To</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {tasks.map((task) => (
                  <TableRow key={task.id} hover>
                    <TableCell sx={{ fontWeight: 500 }}>{task.title}</TableCell>
                    <TableCell><Box sx={getStatusBadge(task.status).sx}>{getStatusBadge(task.status).label}</Box></TableCell>
                    <TableCell>{renderAssignedUsers(task.users)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Box>
    </Box>
  );
}