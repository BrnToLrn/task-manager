import { Outlet, useNavigate } from "react-router-dom";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Avatar,
  Stack,
  Divider,
} from "@mui/material";
import { getUser, logout } from "../auth/auth";

export default function AppLayout() {
  const user = getUser();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const goTo = (path) => {
    navigate(path);
  };

  const navButtonStyle = {
    fontWeight: 600,
    px: 2,
    py: 1,
    borderRadius: 2,
    textTransform: "none",
    transition: "all 0.2s ease",
    color: "rgba(255, 255, 255, 0.9)",
    "&:hover": {
      background: "rgba(255,255,255,0.15)",
      color: "#fff",
      transform: "translateY(-1px)",
    },
  };

  return (
    <>
      {/* NAVBAR */}
      <AppBar
        position="sticky"
        sx={{
          background: "linear-gradient(135deg, #064e3b 0%, #065f46 100%)",
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
          borderBottom: "1px solid rgba(16, 185, 129, 0.2)",
        }}
      >
        <Toolbar sx={{ px: { xs: 2, md: 5 }, py: 0.5 }}>
          
          {/* LEFT: BRAND */}
          <Box 
            onClick={() => goTo("/")} 
            sx={{ display: "flex", alignItems: "center", gap: 1.5, flexGrow: 1, cursor: "pointer" }}
          >
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: "10px",
                background: "linear-gradient(135deg, #84cc16 0%, #10b981 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
                color: "white",
                fontSize: "20px",
                boxShadow: "0 4px 12px rgba(132, 204, 22, 0.3)",
              }}
            >
              T
            </Box>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 800,
                letterSpacing: "-0.5px",
                color: "#fff",
                display: { xs: "none", sm: "block" }
              }}
            >
              Task Manager
            </Typography>
          </Box>

          {/* RIGHT: NAVIGATION & PROFILE */}
          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            
            {/* Dynamic Links Based on Role */}
            <Box sx={{ display: "flex", gap: 0.5, mr: 1 }}>
              {user?.role === "admin" ? (
                <>
                  <Button sx={navButtonStyle} onClick={() => goTo("/admin")}>Dashboard</Button>
                  <Button sx={navButtonStyle} onClick={() => goTo("/admin/tasks")}>Tasks</Button>
                  <Button sx={navButtonStyle} onClick={() => goTo("/admin/employees")}>Employees</Button>
                </>
              ) : (
                <Button sx={navButtonStyle} onClick={() => goTo("/employee")}>My Tasks</Button>
              )}
            </Box>

            <Divider orientation="vertical" flexItem sx={{ bgcolor: "rgba(255,255,255,0.1)", mx: 1, height: 24, alignSelf: "center" }} />

            {/* Profile Section */}
            <Stack direction="row" spacing={1} sx={{ alignItems: "center", ml: 1 }}>
              <Button
                onClick={() => goTo("/profile")}
                sx={{
                  ...navButtonStyle,
                  pl: 0.5,
                  pr: 1.5,
                  display: "flex",
                  gap: 1.5
                }}
              >
                <Avatar
                  src={user?.avatar_url}
                  sx={{
                    width: 32,
                    height: 32,
                    fontSize: "0.9rem",
                    bgcolor: "#10b981",
                    border: "2px solid rgba(255,255,255,0.2)",
                  }}
                >
                  {user?.name?.charAt(0)}
                </Avatar>
                <Typography variant="body2" sx={{ fontWeight: 700, display: { xs: "none", md: "block" } }}>
                  {user?.name}
                </Typography>
              </Button>

              <Button
                variant="outlined"
                onClick={handleLogout}
                sx={{
                  fontWeight: 700,
                  textTransform: "none",
                  borderRadius: "8px",
                  px: 2,
                  color: "#fff",
                  borderColor: "rgba(255,255,255,0.3)",
                  fontSize: "0.85rem",
                  "&:hover": {
                    borderColor: "#f87171",
                    color: "#f87171",
                    background: "rgba(248, 113, 113, 0.05)",
                  },
                }}
              >
                Logout
              </Button>
            </Stack>
          </Stack>

        </Toolbar>
      </AppBar>

      {/* PAGE CONTENT */}
      <Box
        sx={{
          background: "#f0fdf4", // Light emerald tint for the background
          minHeight: "calc(100vh - 64px)",
          width: "100%",
          overflowX: "hidden",
        }}
      >
        <Outlet />
      </Box>
    </>
  );
}