import { Navbar } from "./components/Navbar/Navbar";
import { AdminNavbar } from "./components/Navbar/AdminNavbar";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Outlet,
} from "react-router-dom";

import Login from "./pages/Login";
import Registration from "./pages/Registration";
import Module from "./pages/Module";
import ViewModule from "./pages/ViewModule";
import CardModule from "./components/CardModule";
import Contents from "./pages/Contents";
import SpecialistRegistration from "./pages/SpecialistRegistration";
import AdminContents from "./pages/AdminContents";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import AdminRoute from "./components/auth/AdminRoute";
import Forum from "./pages/Forum";
import EditChildren from "./pages/EditChildren";

// Layout para usuários logados
const Layout = () => (
  <>
    <Navbar />
    <Outlet />
  </>
);

// Layout para admin
const AdminLayout = () => (
  <>
    <AdminNavbar />
    <Outlet />
  </>
);

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Rotas públicas */}
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registration" element={<Registration />} />

          {/* Rota isolada (fora do layout) */}
          <Route path="/card-module" element={
            <CardModule
              title="teste"
              sinopsys="teste"
              thumbnail="teste"
              ageGroup="teste"
            />
          } />

          <Route path="/edit-children" element={<EditChildren />} />
          <Route path="/create-module" element={<Module />} />
          <Route path="/view-module/:id" element={<ViewModule />} />

          {/* Rotas protegidas de usuário comum */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/account" element={<div style={{ padding: "2rem", textAlign: "center" }}>Página da Conta</div>} />
              <Route path="/contents" element={<Contents />} />
              <Route path="/forum" element={<Forum />} />
              <Route path="/specialists" element={<div style={{ padding: "2rem", textAlign: "center" }}>Página dos Especialistas</div>} />
            </Route>
          </Route>

          {/* Rotas de administrador */}
          <Route element={<AdminRoute />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin/specialist-registration" element={<SpecialistRegistration />} />
              <Route path="/admin/specialists" element={<div style={{ padding: "2rem", textAlign: "center" }}>Página dos Especialistas</div>} />
              <Route path="/admin/forum" element={<Forum />} />
              <Route path="/admin/contents" element={<AdminContents />} />
              <Route path="/admin/create-module" element={<Module />} />
            </Route>
          </Route>

          {/* Rota de fallback */}
          <Route
            path="*"
            element={
              <div style={{ padding: "2rem", textAlign: "center" }}>
                Página não encontrada
              </div>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
