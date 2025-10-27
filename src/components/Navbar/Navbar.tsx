import { AppBar, Box, Button, Container, Toolbar } from "@mui/material";
import React from "react";
import { Link, useLocation } from "react-router-dom";

export const Navbar: React.FC = () => {
  const location = useLocation();
  const items = [
    { label: "Conta", path: "/account" },
    { label: "Conteúdos", path: "/contents" },
    { label: "Fórum", path: "/forum" },
    { label: "Especialistas", path: "/specialists" },
  ];

  const routeColors: Record<string, string> = {
    "/account": "#ED67A3",
    "/contents": "#7ABBD7",
    "/forum": "#DF3841",
    "/specialists": "#61BC55",
  };

  const bgColor = routeColors[location.pathname];

  return (
    <AppBar
      elevation={0}
      sx={{
        backgroundColor: bgColor,
        position: "fixed",
        top: 0,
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
            {items.map((item) => (
              <Button
                key={item.path}
                component={Link}
                to={item.path}
                color="inherit"
                sx={{
                  textTransform: "none",
                  fontWeight: location.pathname === item.path ? 700 : 500,
                  fontSize: "16px",
                  fontFamily: "'Alexandria', sans-serif",
                  borderRadius: "9999px",
                  px: "1.25rem",
                  py: "0.35rem",
                  backgroundColor:
                    location.pathname === item.path
                      ? "rgba(255,255,255,0.35)"
                      : "transparent",
                  color: "#FFFFFF",
                  "&:hover": {
                    backgroundColor:
                      location.pathname === item.path
                        ? "rgba(255,255,255,0.45)"
                        : "rgba(255,255,255,0.2)",
                  },
                }}
              >
                {item.label}
              </Button>
            ))}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};
