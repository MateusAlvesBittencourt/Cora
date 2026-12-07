import React from "react";
import { AppBar, Toolbar, Button, Box, Container } from "@mui/material";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export const AdminNavbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const items = [
    { label: "Logout", path: "logout" },
    { label: "Cadastro Especialista", path: "/admin/specialist-registration" },
    { label: "Conteúdos", path: "/admin/contents" },
    { label: "Fórum", path: "/admin/forum" },
    { label: "Especialistas", path: "/admin/specialists" },
  ];

  const routeColors: Record<string, string> = {
    "/admin/specialist-registration": "#ED67A3",
    "/admin/contents": "#7ABBD7",
    "/admin/forum": "#DF3841",
    "/admin/specialists": "#61BC55",
  };

  const bgColor = routeColors[location.pathname];

  return (
    <AppBar
      position="fixed"
      elevation={1}
      sx={{
        backgroundColor: bgColor,
      }}
    >
      <Container maxWidth="lg">
        <Toolbar sx={{ justifyContent: "center" }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              width: "100%",
              gap: { xs: "1rem", sm: "2rem", md: "4rem", lg: "6rem" },
            }}
          >
            {items.map((item) =>
              item.label === "Logout" ? (
                <Button
                  key="logout"
                  color="inherit"
                  sx={{
                    textTransform: "none",
                    fontWeight: "normal",
                    padding: "1rem 0.5rem",
                    fontSize: "16px",
                    fontFamily: "'Alexandria', sans-serif",
                    borderRadius: 0,
                    "&:hover": {
                      backgroundColor: "transparent",
                      opacity: 0.9,
                      borderBottom: "2px solid rgba(255,255,255,0.5)",
                    },
                  }}
                  onClick={() => {
                    logout(); 
                    navigate("/login"); 
                  }}
                >
                  {item.label}
                </Button>
              ) : (
                <Button
                  key={item.path}
                  component={Link}
                  to={item.path}
                  color="inherit"
                  sx={{
                    textTransform: "none",
                    fontWeight:
                      location.pathname === item.path ? "bold" : "normal",
                    borderBottom:
                      location.pathname === item.path ? "2px solid #fff" : "none",
                    padding: "1rem 0.5rem",
                    fontSize: "16px",
                    fontFamily: "'Alexandria', sans-serif",
                    borderRadius: 0,
                    "&:hover": {
                      backgroundColor: "transparent",
                      opacity: 0.9,
                      borderBottom: "2px solid rgba(255,255,255,0.5)",
                    },
                  }}
                >
                  {item.label}
                </Button>
              )
            )}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};
