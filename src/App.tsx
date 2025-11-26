import { Outlet, Route, BrowserRouter as Router, Routes } from "react-router-dom";
import PrivateRoute from "./components/privateRoute";
import CardModule from "./components/CardModule";
import { AdminNavbar } from "./components/Navbar/AdminNavbar";
import { Navbar } from "./components/Navbar/Navbar";
import { AuthProvider } from "./context/AuthContext";
import Account from "./pages/Account";
import AdminContents from "./pages/AdminContents";
import Contents from "./pages/Contents";
import EditChildren from "./pages/EditChildren";
import Forum from "./pages/Forum";
import Login from "./pages/Login";
import PostYourQuestion from "./pages/PostYourQuestion";
import Registration from "./pages/Registration";
import SpecialistEdit from "./pages/SpecialistEdit";
import SpecialistRegistration from "./pages/SpecialistRegistration";
import ViewModule from "./pages/ViewModule";
import Module from "./pages/Module";
import ForumAdmin from "./pages/ForumAdmin";
import ForumPostDetail from "./pages/ForumPostDetail";
import Specialists from "./pages/Specialists";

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

          { /*  PARENT  */}

          <Route element={<PrivateRoute />}>
            <Route path="/edit-children" element={<EditChildren />} />
            <Route path="/post-question" element={<PostYourQuestion />} />
            <Route path="/view-module/:id" element={<ViewModule />} />
            <Route path="/forum/post/:id" element={<ForumPostDetail />} />
            <Route path="/module" element={<ViewModule />} />

            <Route element={<Layout />}>
              <Route path="/account" element={<Account />} />
              <Route path="/contents" element={<Contents />} />
              <Route path="/forum" element={<Forum />} />
              <Route path="/specialists" element={<Specialists />} />
            </Route>
          </Route>

          { /*  ADMIN  */}

          <Route element={<PrivateRoute allowedRoles={['admin']} />}>
            <Route path="/create-module" element={<Module />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route path="specialist-registration" element={<SpecialistRegistration />} />
              <Route path="specialists" element={<Specialists />} />
              <Route path="edit-specialists/:id" element={<SpecialistEdit />} />
              <Route path="forum" element={<Forum />} />
              <Route path="contents" element={<AdminContents />} />
            </Route>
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