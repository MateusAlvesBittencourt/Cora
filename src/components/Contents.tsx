import React, { useEffect, useRef, useState } from "react";
import CardModule from "../components/CardModule";
import { Categories } from "../components/Categories/Categories";
import EmptyState from "../components/EmptyState";
import Popup from "../components/Popup";
import SearchBar from "../components/SearchBar";
import CircleGreenHeartIcon from "../icons/CircleGreenHeartIcon";
import CircleIcon from "../icons/CircleIcon";
import FatCircleIcon from "../icons/FatCircleIcon";
import RedHeartIcon from "../icons/RedHeartIcon";
import moduleService from "../services/moduleService";
import userService from "../services/userService";
import type { ModuleCardResponseDto } from "../types/module";
import type { UserResponseDto } from "../types/user";
import "../styles/Contents.css";
import {
  getUniqueAgeGroupsFromChildren,
  shouldShowAgeFilter,
} from "../utils/ageUtils";

// Força age_group a string[] no front
type UIModuleCard = Omit<ModuleCardResponseDto, "age_group"> & {
  age_group: string[];
};

const Contents: React.FC = () => {
  const [userData, setUserData] = useState<UserResponseDto | null>(null);

  const [availableAgeGroups, setAvailableAgeGroups] = useState<string[]>([]);
  const [ageFilters, setAgeFilters] = useState<Record<string, boolean>>({});

  const [showPopup, setShowPopup] = useState(false);
  const filterBtnRef = useRef<HTMLButtonElement>(null);
  const [popupPosition, setPopupPosition] = useState<{
    top: number;
    left: number;
  }>({ top: 0, left: 0 });

  const [modules, setModules] = useState<UIModuleCard[]>([]);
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

  // Converter módulos para buckets fixos
  const mapToBucket = (age: string): string | null => {
    const a = age.toLowerCase();
    if (a.includes("até 3 anos")) return "até 3 anos";
    if (a.includes("4 a 6 anos")) return "4 a 6 anos";
    if (a.includes("7 a 12 anos")) return "7 a 12 anos";
    if (a.includes("13 a 17 anos")) return "13 a 17 anos";
    return null;
  };

  // Carrega usuário apenas UMA VEZ
  useEffect(() => {
    const loadUserData = async () => {
      try {
        const user = await userService.getCurrentUser();
        setUserData(user);

        const uniqueGroups = getUniqueAgeGroupsFromChildren(user.children || []);

        const initialFilters: Record<string, boolean> = {};
        uniqueGroups.forEach((group) => {
          initialFilters[group] = true;
        });

      } catch (error) {
        setUserData(null);
        setAvailableAgeGroups([]);
        setAgeFilters({});
      }
    };

    loadUserData();
  }, []);

  // Carrega módulos (reage a categoria e busca)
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

        const normalized: UIModuleCard[] = (moduleData || []).map((m) => ({
          ...m,
          age_group: Array.isArray(m.age_group)
            ? m.age_group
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

  // Filtrar módulos
  const filteredModules = modules.filter((module) => {
    if (availableAgeGroups.length === 0) return true;

    return module.age_group.some((moduleAge) => {
      const bucket = mapToBucket(moduleAge);
      if (!bucket) return false;
      return ageFilters[bucket] === true;
    });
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
            <h1 className="contents-greeting">
              Olá{userData ? `, ${userData.name}` : ""}!
            </h1>
          </div>

          <p className="contents-question">O que você gostaria de aprender hoje?</p>

          <div className="search-container">
            <SearchBar onSearch={setSearchTerm} />
          </div>

          {shouldShowAgeFilter(userData?.children || []) && (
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
          )}
        </div>

        <div className="categories-wrapper">
          <Categories
            selectedCategory={selectedCategory}
            onCategoryChange={(category) => {
              if (
                category === "Para você" ||
                category === "Recentes" ||
                category === "Populares"
              ) {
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
                ? ["Verifique a escrita", "Use termos mais simples", "Altere os filtros de idade"]
                : ["Experimente outras faixas etárias", "Explore outras categorias", "Aguarde novos conteúdos"]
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
