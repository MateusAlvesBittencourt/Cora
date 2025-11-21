import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { theme } from "./theme";
import "./index.css";
import { AuthProvider } from "./context/AuthContext";
import forumPostDetail from "./pages/ForumPostDetail";
import ForumPostDetail from "./pages/ForumPostDetail";

const root = ReactDOM.createRoot(
  document.getElementById("root") as HTMLElement,
);
root.render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <ForumPostDetail />
      </AuthProvider>
    </ThemeProvider>
  </React.StrictMode>,
);
