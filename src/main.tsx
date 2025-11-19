import React from "react";
import ReactDOM from "react-dom/client";
import ForumPostDetail from "./pages/ForumPostDetail";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { theme } from "./theme";
import "./index.css";

const root = ReactDOM.createRoot(
  document.getElementById("root") as HTMLElement,
);
root.render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {/* Development: show only ForumPostDetail on startup */}
      <MemoryRouter initialEntries={["/forum/post/1"]}>
        <Routes>
          <Route path="/forum/post/:postId" element={<ForumPostDetail />} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>
  </React.StrictMode>,
);
