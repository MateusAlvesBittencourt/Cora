import Contents from "../components/Contents";
import { Button, Box } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const AdminContents: React.FC = () => {
  const navigate = useNavigate();
  const { userType } = useAuth();

  return (
    <Box sx={{ position: "relative", minHeight: "100vh" }}>
      <Contents />

      {userType === "admin" && (
        <Button
          variant="contained"
          sx={{
            position: "absolute",
            top: "37rem",
            right: "5rem",
            zIndex: 10,
            backgroundColor: "#76BCD7",
            borderRadius: "100px",
            px: 5,
            py: 1,
            fontFamily: "'Alegreya Sans', sans-serif",
            fontSize: "20px",
            fontWeight: 500,
            textTransform: "none",
          }}
          onClick={() => navigate("/create-module")}
        >
          Criar Módulo
        </Button>
      )}
    </Box>
  );
};

export default AdminContents;
