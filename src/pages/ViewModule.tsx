import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ModuleText from "../components/Module/ModuleText";
import moduleService from "../services/moduleService";
import type { ModuleResponseDto } from "../types/module";

import "../styles/Module.css";

import FatCircleIcon from "../icons/FatCircleIcon";
import CircleIcon from "../icons/CircleIcon";
import RedHeartIcon from "../icons/RedHeartIcon";
import CircleGreenHeartIcon from "../icons/CircleGreenHeartIcon";
import ArrowIcon from "../icons/ArrowIcon";
import CircleHeartIcon from "../icons/CircleHeartIcon";

import authService from "../services/authService";

export default function ViewModule() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [moduleData, setModuleData] = useState<ModuleResponseDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(1);

  useEffect(() => {
    const fetchModule = async () => {
      if (!id) {
        setError("ID do módulo não fornecido");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const module = await moduleService.getModuleById(id);
        setModuleData(module);
      } catch (err) {
        console.error("Erro ao carregar módulo:", err);
        setError("Erro ao carregar módulo. Usando dados de exemplo.");

        // Dados de exemplo em caso de erro (fallback)
        const fallbackModule: ModuleResponseDto = {
          title: "Módulo Exemplo",
          contents: [
            {
              content_id: "1",
              text: "Conteúdo 1 - Este é o primeiro conteúdo do módulo exemplo.",
              image: "",
              template: "",
              video_link: "",
            },
            {
              content_id: "2",
              text: "Conteúdo 2 - Este é o segundo conteúdo do módulo exemplo.",
              image: "",
              template: "",
              video_link: "",
            },
            {
              content_id: "3",
              text: "Conteúdo 3 - Este é o terceiro conteúdo do módulo exemplo.",
              image: "",
              template: "",
              video_link: "",
            },
          ],
        };
        setModuleData(fallbackModule);
      } finally {
        setLoading(false);
      }
    };

    fetchModule();
  }, [id]);

  const handleVoltar = () => {
    if (step === 2) {
      setStep(1);
    } else {
      const userType = authService.getCurrentUserType();
      if (userType === "admin") {
        navigate("/admin/contents");
      } else {
        navigate("/contents");
      }
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading-container">
          <p>Carregando módulo...</p>
        </div>
      </div>
    );
  }

  if (error && !moduleData) {
    return (
      <div className="container">
        <div className="error-container">
          <p>{error}</p>
          <button onClick={() => navigate("/contents")}>
            Voltar para Conteúdos
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="top-bar">
        <button className="voltar-button" onClick={handleVoltar}>
          <ArrowIcon
            className="voltar-icon"
            color="#FFFFFF"
            circleColor="transparent"
          />{" "}
          Voltar
        </button>
      </div>

      <div className="background-elements">
        <FatCircleIcon
          className="bg-circle top-left"
          color="#7ABBD7"
          width={400}
          height={400}
        />
        <CircleIcon
          className="bg-circle top-right"
          color="#FDC647"
          width={300}
          height={300}
        />
        <RedHeartIcon
          className="bg-heart bottom-left"
          color="#DF3841"
          width={350}
          height={350}
        />
        <CircleGreenHeartIcon
          className="bg-circle bottom-right"
          color="#61BC55"
          width={350}
          height={350}
        />
      </div>

      <div className="content-section">
        {error && <div className="error-message">{error}</div>}

        {moduleData ? (
          <>
            <div className="container-title">
              <div className="heart-icon">
                <CircleHeartIcon
                  width={70}
                  height={70}
                  circleColor="#fff"
                  heartColor="red"
                  rotate={0}
                  direction="right"
                />
              </div>
              <h2 className="title">{moduleData.title}</h2>
              {moduleData.contents.length > 0 && (
                <p className="textarea">{moduleData.contents[0].text}</p>
              )}
            </div>

            {moduleData.contents.slice(1).map((content) => (
              <ModuleText
                key={content.content_id}
                text={content.text}
                readOnly={true}
              />
            ))}
          </>
        ) : (
          <div className="no-content-message">
            Nenhum conteúdo disponível para este módulo.
          </div>
        )}
      </div>
    </div>
  );
}
