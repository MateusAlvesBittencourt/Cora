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
  ageGroups: string[];
}

const CardModule: FC<CardModuleProps> = ({
  moduleId,
  title,
  sinopsys,
  thumbnail,
  ageGroups,
}) => {
  const navigate = useNavigate();
  const accent = useMemo(
    () => COLORS[Math.floor(Math.random() * COLORS.length)],
    []
  );

  const handleCardClick = () => {
    if (moduleId) navigate(`/view-module/${moduleId}`);
  };

  console.log(thumbnail)

  return (
    <div
      className={styles.card}
      onClick={handleCardClick}
      style={{ cursor: moduleId ? "pointer" : "default" }}
    >
      <div className={styles.card_inner}>
        <div
          className={styles.card_thumbnail}
          style={{ borderColor: accent }}
        >
          <img src={String(thumbnail)} alt={title} />
        </div>

        <div className={styles.card_content}>
          <div className={styles.card_header}>
            <h2 style={{ color: accent }}>{title}</h2>
            <div className={styles.age_groups}>
              {ageGroups.length > 0 ? (
                ageGroups.map((group) => (
                  <span
                    key={group}
                    className={styles.age_badge}
                  >
                    {group}
                  </span>
                ))
              ) : (
                <span className={styles.age_badge_empty}>
                  Sem faixa etária
                </span>
              )}
            </div>
          </div>
          <p>{sinopsys}</p>
        </div>
      </div>
    </div>
  );
};

export default CardModule;
