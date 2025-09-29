import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "../../styles/SpecialistNavbar.module.css";

const SpecialistNavbar: React.FC = () => {
  const navigate = useNavigate();
  const [ativo, setAtivo] = useState("Cadastro"); 

  const handleContextChange = (context: string) => {
    setAtivo(context);            
    console.log("Contexto:", context);
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.logoSection} onClick={() => navigate("/")}></div>

      <div className={styles.contextSection}>
        {["Cadastro de Especialista", "Conteúdos", "Fórum", "Especialistas"].map((item) => (
          <button
            key={item}
            className={`${styles.contextButton} ${
              ativo === item ? styles.active : ""
            }`}
            onClick={() => handleContextChange(item)}
          >
            {item}
          </button>
        ))}
      </div>
    </nav>
  );
};

export default SpecialistNavbar;
