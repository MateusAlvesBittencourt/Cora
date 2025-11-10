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

type AgeBucket = "9-12 anos" | "13-15 anos";
type AgeFilters = Record<AgeBucket, boolean>;

// Força age_group a string[] no front
type UIModuleCard = Omit<ModuleCardResponseDto, "age_group"> & {
  age_group: string[];
};

const Contents: React.FC = () => {
  const [ageFilters, setAgeFilters] = useState<AgeFilters>({
    "9-12 anos": true,
    "13-15 anos": true,
  });
  const [showPopup, setShowPopup] = useState(false);
  const filterBtnRef = useRef<HTMLButtonElement>(null);
  const [popupPosition, setPopupPosition] = useState<{ top: number; left: number }>({ top: 0, left: 0 });

  const [modules, setModules] = useState<UIModuleCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<
    "Para você" | "Recentes" | "Populares"
  >("Populares");
  const [searchTerm, setSearchTerm] = useState<string>("");

  const handleAgeFilterChange = (ageGroup: string, checked: boolean) => {
    setAgeFilters((prev) => ({
      ...prev,
      [ageGroup as AgeBucket]: checked,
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

  const mapToBucket = (age: string): AgeBucket | null => {
    const a = age.toLowerCase();
    if (
      a.includes("até 3") ||
      a.includes("4 a 6") ||
      a.includes("5-7") ||
      a.includes("8-10") ||
      a.includes("9-12") ||
      a.includes("7 a 12") ||
      a.includes("crian")
    ) return "9-12 anos";
    if (
      a.includes("13-15") ||
      a.includes("13 a 15") ||
      a.includes("13 a 17") ||
      a.includes("adolesc")
    ) return "13-15 anos";
    return null;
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

        // Normaliza age_group -> string[]
        const normalized: UIModuleCard[] = (moduleData || []).map((m) => ({
          ...m,
          age_group: Array.isArray(m.age_group)
            ? (m.age_group as string[])
            : m.age_group
            ? [m.age_group as unknown as string]
            : [],
        }));

        setModules(normalized);
      } catch (err) {
        console.error("❌ Erro ao carregar módulos:", err);
        setModules([]);
      } finally {
        setLoading(false);
      }
    };

    if (searchTerm.trim()) {
      const t = setTimeout(loadModules, 500);
      return () => clearTimeout(t);
    } else {
      loadModules();
    }
  }, [selectedCategory, searchTerm]);

  const filteredModules = modules.filter((module) => {
    const buckets = new Set(
      module.age_group
        .map(mapToBucket)
        .filter((b): b is AgeBucket => b !== null)
    );
    return Array.from(buckets).some((b) => ageFilters[b]);
  });

  return (
    <>
      <div className="background-elements">
        <FatCircleIcon className="bg-circle top-left" color="#7ABBD7" width="30rem" height="30rem" />
        <CircleIcon className="bg-circle top-right" color="#FDC647" width="25rem" height="25rem" />
        <RedHeartIcon className="bg-heart red-heart bottom-left" color="#DF3841" width="25rem" height="25rem" />
        <CircleGreenHeartIcon className="bg-circle bottom-right" color="#61BC55" width="25rem" height="25rem" />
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
                ]}
              type={searchTerm.trim() ? "search" : "empty"}  />
        ) : (
          <div className="card-grid">
            {filteredModules.map((module) => (
              <CardModule
                key={module.module_id}
                moduleId={module.module_id}
                title={module.title}
                sinopsys={module.synopsis}
                thumbnail={module.thumbnail}
                ageGroups={module.age_group}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default Contents;
