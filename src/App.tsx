import {
  Outlet,
  Route,
  BrowserRouter as Router,
  Routes,
} from "react-router-dom";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import CardModule from "./components/CardModule";
import { AdminNavbar } from "./components/Navbar/AdminNavbar";
import { Navbar } from "./components/Navbar/Navbar";
import { AuthProvider } from "./context/AuthContext";
import AdminContents from "./pages/AdminContents";
import Contents from "./pages/Contents";
import Login from "./pages/Login";
import Registration from "./pages/Registration";
import SpecialistRegistration from "./pages/SpecialistRegistration";
import ViewModule from "./pages/ViewModule";

const Layout = () => {
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  );
};

const AdminLayout = () => (
  <>
    <AdminNavbar />
    <Outlet />
  </>
);

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registration" element={<Registration />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/view-module/:id" element={<ViewModule />} />
            <Route path="/module" element={<ViewModule />} />
            {/* Rota de fallback */}
            <Route
              path="/card-module"
              element={
                <CardModule
                  title={"teste"}
                  sinopsys={"teste"}
                  thumbnail={"teste"}
                  ageGroup={"teste"}
                />
              }
            />
            <Route element={<Layout />}>
              <Route
                path="/account"
                element={
                  <div style={{ padding: "2rem", textAlign: "center" }}>
                    Página da Conta
                  </div>
                }
              />
              <Route path="/contents" element={<Contents />} />
              <Route
                path="/forum"
                element={
                  <div style={{ padding: "2rem", textAlign: "center" }}>
                    Página do Fórum
                  </div>
                }
              />
              <Route
                path="/specialists"
                element={
                  <div style={{ padding: "2rem", textAlign: "center" }}>
                    Página dos Especialistas
                  </div>
                }
              />
            </Route>
            <Route path="/admin" element={<AdminLayout />}>
              <Route
                path="specialist-registration"
                element={<SpecialistRegistration />}
              />
              <Route
                path="specialists"
                element={
                  <div style={{ padding: "2rem", textAlign: "center" }}>
                    Página dos Especialistas
                  </div>
                }
              />
              <Route
                path="forum"
                element={
                  <div style={{ padding: "2rem", textAlign: "center" }}>
                    Página do Fórum
                  </div>
                }
              />
              <Route
                path="contents" element={<AdminContents />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
