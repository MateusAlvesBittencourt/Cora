import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { theme } from "./theme";
import "./index.css";
import SpecialistRegistration from "./pages/SpecialistRegistration";
import SpecialistNavbar from './components/Navbar/SpecialistNavbar';

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <SpecialistRegistration /> 
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>
);