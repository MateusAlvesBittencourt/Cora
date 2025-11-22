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
import Account from "./pages/Account";
import SpecialistRegistration from "./pages/SpecialistRegistration";
import EditChildren from "./pages/EditChildren";
import Forum from "./pages/Forum";
import PostYourQuestion from "./pages/PostYourQuestion";
import ViewModule from "./pages/ViewModule";
import Module from "./pages/Module";
import ForumAdmin from "./pages/ForumAdmin";
import ForumPostDetail from "./pages/ForumPostDetail";

const Layout = () => (
  <>
    <Navbar />
    <Outlet />
  </>
);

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
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registration" element={<Registration />} />
          <Route path="/create-module" element={<Module />} />
          <Route path="/edit-children" element={<EditChildren />} />
          <Route path="/post-question" element={<PostYourQuestion />} />
          <Route path="/forum/post/:id" element={<ForumPostDetail />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/view-module/:id" element={<ViewModule />} />
            <Route path="/module" element={<ViewModule />} />
          </Route>
          <Route
            path="/card-module"
            element={
              <CardModule
                title="teste"
                sinopsys="teste"
                thumbnail="teste"
                ageGroups={["teste"]}
              />
            }
          />
          <Route element={<Layout />}>
            <Route path="/account" element={<Account />} />
            <Route path="/contents" element={<Contents />} />
            <Route path="/forum" element={<Forum />} />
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
            <Route path="forum" element={<ForumAdmin />} />
            <Route path="contents" element={<AdminContents />} />
          </Route>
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
