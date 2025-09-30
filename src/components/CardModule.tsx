import type { FC } from "react";
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import styles from "../styles/CardModule.module.css";

// Definindo cores disponíveis
const COLORS = [
  "#FF5757", // vermelho
  "#4A90E2", // azul
  "#50C878", // verde
  "#9370DB", // roxo
];

interface CardModuleProps {
  moduleId?: string;
  title: string;
  sinopsys: string;
  thumbnail: string;
  ageGroup: string;
}

const CardModule: FC<CardModuleProps> = ({
  moduleId,
  title,
  sinopsys,
  thumbnail,
  ageGroup,
}) => {
  const navigate = useNavigate();

  const ageParts = ageGroup.split(" ");
  const randomColor = useMemo(() => {
    return COLORS[Math.floor(Math.random() * COLORS.length)];
  }, []);

  const handleCardClick = () => {
    if (moduleId) {
      navigate(`/view-module/${moduleId}`);
    }
  };

  return (
    <div
      className={styles.card}
      onClick={handleCardClick}
      style={{ cursor: moduleId ? "pointer" : "default" }}
    >
      <div className={styles.card_inner}>
        <div
          className={styles.card_thumbnail}
          style={{
            borderColor: randomColor,
          }}
        >
          <img src={thumbnail} alt={title} />
        </div>

        <div className={styles.card_content}>
          <div className={styles.card_header}>
            <h2 style={{ color: randomColor }}>{title}</h2>
            <span className={styles.age_range}>
              {ageParts[0]} <br /> {ageParts[1]}
            </span>
          </div>
          <p>{sinopsys}</p>
        </div>
      </div>
    </div>
  );
};

export default CardModule;
