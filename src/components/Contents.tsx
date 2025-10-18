import React, { useState, useEffect, useRef } from "react";
import "../styles/Contents.css";
import SearchBar from "../components/SearchBar";
import { Categories } from "../components/Categories/Categories";
import Popup from "../components/Popup";
import CardModule from "../components/CardModule";
import EmptyState from "../components/EmptyState";
import CircleIcon from "../icons/CircleIcon";
import FatCircleIcon from "../icons/FatCircleIcon";
import RedHeartIcon from "../icons/RedHeartIcon";
import CircleGreenHeartIcon from "../icons/CircleGreenHeartIcon";
import moduleService from "../services/moduleService";
import type { ModuleCardResponseDto } from "../types/module";

const Contents: React.FC = () => {
  const [ageFilters, setAgeFilters] = useState({
    "9-12 anos": true,
    "13-15 anos": true,
  });
  const [showPopup, setShowPopup] = useState(false);
  const filterBtnRef = useRef<HTMLButtonElement>(null);
  const [popupPosition, setPopupPosition] = useState<{ top: number; left: number }>({ top: 0, left: 0 });

  const [modules, setModules] = useState<ModuleCardResponseDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<
    "Para você" | "Recentes" | "Populares"
  >("Populares");
  const [searchTerm, setSearchTerm] = useState<string>("");

  const handleAgeFilterChange = (ageGroup: string, checked: boolean) => {
    setAgeFilters((prev) => ({
      ...prev,
      [ageGroup]: checked,
    }));
  };

  const openPopup = () => {
    if (filterBtnRef.current) {
      const rect = filterBtnRef.current.getBoundingClientRect();
      setPopupPosition({
        top: rect.bottom + window.scrollY + 8, 
        left: rect.left + window.scrollX,
      });
    }
    setShowPopup(true);
  };

  useEffect(() => {
    const loadModules = async () => {
      try {
        setLoading(true);
        let moduleData: ModuleCardResponseDto[];

        if (searchTerm.trim()) {
          moduleData = await moduleService.searchModules(searchTerm);
        } else {
          switch (selectedCategory) {
            case "Para você":
              moduleData = await moduleService.getRecommendedModules();
              break;
            case "Recentes":
              moduleData = await moduleService.getRecentModules();
              break;
            case "Populares":
            default:
              moduleData = await moduleService.getPopularModules();
              break;
          }
        }

        console.log("📊 Módulos carregados da API:", moduleData);
        setModules(moduleData || []);
      } catch (err) {
        console.error("❌ Erro ao carregar módulos:", err);
        setModules([]);
      } finally {
        setLoading(false);
      }
    };

    if (searchTerm.trim()) {
      const debounceTimeout = setTimeout(() => {
        loadModules();
      }, 500);
      return () => clearTimeout(debounceTimeout);
    } else {
      loadModules();
    }
  }, [selectedCategory, searchTerm]);

  const filteredModules = modules.filter((module) => {
    const ageGroupMap: { [key: string]: string } = {
      "5-7": "9-12 anos",
      "8-10": "9-12 anos",
      "9-12": "9-12 anos",
      "13-15": "13-15 anos",
      "9-12 anos": "9-12 anos",
      "13-15 anos": "13-15 anos",
      crianca: "9-12 anos",
      adolescente: "13-15 anos",
    };

    const mappedAgeGroup = ageGroupMap[module.age_group] || "9-12 anos";

    return ageFilters[mappedAgeGroup as keyof typeof ageFilters];
  });

  return (
    <>
      <div className="background-elements">
        <FatCircleIcon
          className="bg-circle top-left"
          color="#7ABBD7"
          width="30rem"
          height="30rem"
        />
        <CircleIcon
          className="bg-circle top-right"
          color="#FDC647"
          width="25rem"
          height="25rem"
        />
        <RedHeartIcon
          className="bg-heart red-heart bottom-left"
          color="#DF3841"
          width="25rem"
          height="25rem"
        />
        <CircleGreenHeartIcon
          className="bg-circle bottom-right"
          color="#61BC55"
          width="25rem"
          height="25rem"
        />
      </div>

      <div className="contents-page">
        <div className="header-search-section">
          <div className="header-row">
            <h1 className="contents-greeting">Olá, Maria!</h1>
          </div>

          <p className="contents-question">
            O que você gostaria de aprender hoje?
          </p>

          <div className="search-container">
            <SearchBar onSearch={setSearchTerm} />
          </div>
          <div className="filter-age-row">
            <button
              ref={filterBtnRef}
              className="filter-age-btn"
              onClick={openPopup}
              type="button"
            >
              Filtrar por idade
            </button>
            {showPopup && (
              <Popup
                ageFilters={ageFilters}
                onAgeFilterChange={handleAgeFilterChange}
                onClose={() => setShowPopup(false)}
                position={popupPosition}
              />
            )}
          </div>
        </div>

        <div className="categories-wrapper">
          <Categories
            selectedCategory={selectedCategory}
            onCategoryChange={(category) => {
              if (category === "Para você" || category === "Recentes" || category === "Populares") {
                setSelectedCategory(category);
              }
            }}
            type="content"
          />
        </div>

        {loading ? (
          <div className="loading-message">Carregando módulos...</div>
        ) : filteredModules.length === 0 ? (
          <EmptyState
            icon="📚"
            title="Nenhum módulo disponível no momento"
            description={
              searchTerm.trim()
                ? "Não encontramos módulos com esse termo de busca."
                : "Não há módulos disponíveis no momento para os filtros selecionados."
            }
            suggestions={
              searchTerm.trim()
                ? [
                    "Verificar se digitou corretamente",
                    "Tentar palavras mais simples",
                    "Modificar os filtros de idade",
                  ]
                : [
                    "Experimentar outras faixas etárias",
                    "Navegar pelas diferentes categorias",
                    "Aguardar novos conteúdos em breve",
                  ]
            }
            type={searchTerm.trim() ? "search" : "empty"}
          />
        ) : (
          <div className="card-grid">
            {filteredModules.map((module) => (
              <CardModule
                key={module.module_id}
                moduleId={module.module_id}
                title={module.title}
                sinopsys={module.synopsis}
                thumbnail={module.thumbnail}
                ageGroup={module.age_group}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default Contents;
