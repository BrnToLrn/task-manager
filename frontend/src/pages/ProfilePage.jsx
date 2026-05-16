import { useState, useEffect } from "react"; // Added useEffect for cleanup
import { getUser } from "../auth/auth";
import api from "../api/axios";

import {
  Box,
  Card,
  TextField,
  Button,
  Typography,
  Avatar,
  Alert,
  Container,
  Divider,
  CircularProgress,
  Chip,
  Stack,
  IconButton,
} from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import SaveIcon from "@mui/icons-material/Save";
import BadgeIcon from "@mui/icons-material/Badge";
import EmailIcon from "@mui/icons-material/Email";
import LockIcon from "@mui/icons-material/Lock";

export default function ProfilePage() {
  const currentUser = getUser();
  const [name, setName] = useState(currentUser?.name || "");
  const [email, setEmail] = useState(currentUser?.email || "");
  const [password, setPassword] = useState("");
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null); // State for the preview image
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // Handle file selection and create preview URL
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      const url = URL.createObjectURL(selectedFile);
      setPreviewUrl(url);
    }
  };

  // Clean up the object URL to avoid memory leaks
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleUpdate = async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const formData = new FormData();
      formData.append("name", name);
      formData.append("email", email);
      if (password) formData.append("password", password);
      formData.append("_method", "PATCH");

      if (file) {
        formData.append("avatar", file);
      }

      const res = await api.post(`/profile/${currentUser.id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      localStorage.setItem("user", JSON.stringify(res.data.user));
      setSuccess("Profile updated successfully!");

      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (err) {
      setError(err.response?.data?.message || "Profile update failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #f0fdf4 0%, #f8fafc 100%)",
        py: { xs: 4, md: 8 },
        px: 2,
      }}
    >
      <Container maxWidth="md">
        <Card
          sx={{
            borderRadius: 6,
            boxShadow: "0 20px 40px rgba(0, 0, 0, 0.04)",
            overflow: "hidden",
            border: "1px solid rgba(16, 185, 129, 0.1)",
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
          }}
        >
          {/* LEFT PANEL - Profile Preview */}
          <Box
            sx={{
              flex: 1,
              background: "linear-gradient(180deg, #10b981 0%, #059669 100%)",
              p: 4,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              textAlign: "center",
            }}
          >
            <Box sx={{ position: "relative", mb: 3 }}>
              <Avatar
                // Logic: Show previewUrl if it exists, otherwise fall back to currentUser avatar
                src={previewUrl || currentUser?.avatar_url}
                sx={{
                  width: 140,
                  height: 140,
                  border: "4px solid rgba(255,255,255,0.3)",
                  boxShadow: "0 10px 20px rgba(0,0,0,0.1)",
                  fontSize: "3rem",
                  bgcolor: "#047857"
                }}
              >
                {!previewUrl && !currentUser?.avatar_url && currentUser?.name?.charAt(0)}
              </Avatar>
              
              <label htmlFor="avatar-upload">
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  style={{ display: "none" }}
                />
                <IconButton
                  component="span"
                  sx={{
                    position: "absolute",
                    bottom: 5,
                    right: 5,
                    bgcolor: "white",
                    color: "#10b981",
                    boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                    "&:hover": { bgcolor: "#f0fdf4" },
                  }}
                  size="small"
                >
                  <CloudUploadIcon fontSize="small" />
                </IconButton>
              </label>
            </Box>

            <Typography variant="h5" sx={{ fontWeight: 800, mb: 0.5 }}>
              {name || currentUser?.name}
            </Typography>
            <Chip
              label={currentUser?.role || "Member"}
              size="small"
              sx={{
                bgcolor: "rgba(255,255,255,0.2)",
                color: "white",
                fontWeight: 700,
                mb: 2,
                backdropFilter: "blur(4px)",
              }}
            />
            <Typography variant="body2" sx={{ opacity: 0.8, mb: 3 }}>
              {email || currentUser?.email}
            </Typography>

            {file && (
              <Chip
                label="Discard Preview"
                onDelete={() => {
                  setFile(null);
                  setPreviewUrl(null);
                }}
                sx={{ 
                  bgcolor: "white", 
                  color: "#059669", 
                  fontWeight: 600,
                  "& .MuiChip-deleteIcon": { color: "#ef4444" }
                }}
              />
            )}
          </Box>

          {/* RIGHT PANEL - Form Settings */}
          <Box sx={{ flex: 1.5, p: { xs: 3, md: 5 }, bgcolor: "white" }}>
            <Typography variant="h6" sx={{ fontWeight: 800, color: "#064e3b", mb: 1 }}>
              Account Settings
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Update your personal information and profile picture.
            </Typography>

            <Stack spacing={3}>
              {success && (
                <Alert severity="success" sx={{ borderRadius: 3, fontWeight: 600 }}>
                  {success}
                </Alert>
              )}
              {error && (
                <Alert severity="error" sx={{ borderRadius: 3, fontWeight: 600 }}>
                  {error}
                </Alert>
              )}

              <TextField
                fullWidth
                label="Full Name"
                variant="outlined"
                value={name}
                onChange={(e) => setName(e.target.value)}
                InputProps={{
                  startAdornment: <BadgeIcon sx={{ mr: 1, color: "text.secondary" }} />,
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 3,
                    "&.Mui-focused fieldset": { borderColor: "#10b981" },
                  },
                }}
              />

              <TextField
                fullWidth
                label="Email Address"
                variant="outlined"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                InputProps={{
                  startAdornment: <EmailIcon sx={{ mr: 1, color: "text.secondary" }} />,
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 3,
                    "&.Mui-focused fieldset": { borderColor: "#10b981" },
                  },
                }}
              />

              <TextField
                fullWidth
                label="New Password"
                type="password"
                placeholder="Leave blank to keep current"
                variant="outlined"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                InputProps={{
                  startAdornment: <LockIcon sx={{ mr: 1, color: "text.secondary" }} />,
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 3,
                    "&.Mui-focused fieldset": { borderColor: "#10b981" },
                  },
                }}
              />

              <Divider sx={{ my: 1 }} />

              <Button
                fullWidth
                variant="contained"
                onClick={handleUpdate}
                disabled={loading}
                startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                sx={{
                  py: 1.5,
                  borderRadius: 3,
                  fontWeight: 700,
                  textTransform: "none",
                  fontSize: "1rem",
                  bgcolor: "#10b981",
                  boxShadow: "0 10px 15px -3px rgba(16, 185, 129, 0.2)",
                  "&:hover": {
                    bgcolor: "#059669",
                    boxShadow: "0 20px 25px -5px rgba(16, 185, 129, 0.3)",
                  },
                }}
              >
                {loading ? "Saving Changes..." : "Save Changes"}
              </Button>
            </Stack>
          </Box>
        </Card>
      </Container>
    </Box>
  );
}