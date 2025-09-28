import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import SpecialistRegistration from "./pages/SpecialistRegistration";

const root = ReactDOM.createRoot(
  document.getElementById("root") as HTMLElement
);
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <SpecialistRegistration />
    </BrowserRouter>
  </React.StrictMode>
);
