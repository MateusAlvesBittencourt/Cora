import React, { useState, useEffect } from "react";
import "../styles/Contents.css";
import SearchBar from "../components/SearchBar";
import { Categories } from "../components/Categories/Categories";
import Popup from "../components/Popup";
import CardModule from "../components/CardModule";
import CircleIcon from "../icons/CircleIcon";
import FatCircleIcon from "../icons/FatCircleIcon";
import RedHeartIcon from "../icons/RedHeartIcon";
import CircleGreenHeartIcon from "../icons/CircleGreenHeartIcon";
import moduleService from "../services/moduleService";
import type { ModuleCardResponseDto } from "../types/module";

// Importação das imagens
import VitoImg from "../assets/Vitor.png";
import ClaraImg from "../assets/Clara.png";
import RafaImg from "../assets/Rafa.png";
import CoraGroupImg from "../assets/CoraGroup.png";

const Contents: React.FC = () => {
  console.log("Contents component renderizado!");
  
  // Estado para controlar os filtros de idade
  const [ageFilters, setAgeFilters] = useState({
    "9-12 anos": true,
    "13-15 anos": true,
  });

  // Estados para os módulos carregados da API
  const [modules, setModules] = useState<ModuleCardResponseDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<"Para você" | "Recentes" | "Populares">("Populares");
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Função para atualizar os filtros
  const handleAgeFilterChange = (ageGroup: string, checked: boolean) => {
    setAgeFilters(prev => ({
      ...prev,
      [ageGroup]: checked
    }));
  };

  // Effect para carregar módulos iniciais
  useEffect(() => {
    console.log("useEffect disparado! selectedCategory:", selectedCategory);
    
    const loadModulesForCategory = async () => {
      try {
        console.log(`Carregando módulos para categoria: ${selectedCategory}`);
        setLoading(true);
        setError(null);
        let moduleData: ModuleCardResponseDto[];

        switch (selectedCategory) {
          case "Para você":
            console.log("Chamando getRecommendedModules()");
            moduleData = await moduleService.getRecommendedModules();
            break;
          case "Recentes":
            console.log("Chamando getRecentModules()");
            moduleData = await moduleService.getRecentModules();
            break;
          case "Populares":
          default:
            console.log("Chamando getPopularModules()");
            moduleData = await moduleService.getPopularModules();
            break;
        }

        console.log("Módulos carregados com sucesso:", moduleData);
        setModules(moduleData);
      } catch (err) {
        console.error("Erro ao carregar módulos:", err);
        setError("Erro ao carregar módulos. Usando dados de exemplo.");
        
        // Dados de exemplo em caso de erro (fallback)
        const fallbackData: ModuleCardResponseDto[] = [
          {
            module_id: "1",
            title: "Prevenção de Abusos",
            age_group: "9-12 anos",
            sinopsys:
              "Nesta seção, ajudamos os pequenos a entender o que é um comportamento seguro e como identificar situações que podem não ser apropriadas. Além de reforçar a importância de sempre buscar ajuda de adultos de confiança.",
            thumbnail: VitoImg,
          },
          {
            module_id: "2",
            title: "CORPO E CONSENTIMENTO",
            age_group: "9-12 anos",
            sinopsys:
              'Nesta seção, apresentamos conteúdos que ajudam os pequenos a reconhecer seus limites, saber quem pode tocar e onde, e entender a importância de dizer "sim" ou "não" de forma clara e segura.',
            thumbnail: ClaraImg,
          },
          {
            module_id: "3",
            title: "CORPO E CONSENTIMENTO",
            age_group: "9-12 anos",
            sinopsys:
              'Nesta seção, apresentamos conteúdos que ajudam os pequenos a reconhecer seus limites, saber quem pode tocar e onde, e entender a importância de dizer "sim" ou "não" de forma clara e segura.',
            thumbnail: RafaImg,
          },
          {
            module_id: "4",
            title: "Respeito começa com o corpo",
            age_group: "13-15 anos",
            sinopsys:
              "Nesta seção, apresentamos conteúdos que ajudam os pequenos a reconhecer e aprender sobre as mudanças do corpo que ocorrem no período da puberdade.",
            thumbnail: CoraGroupImg,
          },
        ];
        console.log("Usando dados de fallback:", fallbackData);
        setModules(fallbackData);
      } finally {
        setLoading(false);
      }
    };

    loadModulesForCategory();
  }, [selectedCategory]);

  // Effect para busca
  useEffect(() => {
    const handleSearchEffect = async () => {
      if (!searchTerm.trim()) {
        // Carregar módulos da categoria selecionada se não há termo de busca
        setLoading(true);
        setError(null);
        let moduleData: ModuleCardResponseDto[];

        try {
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
          setModules(moduleData);
        } catch (err) {
          console.error("Erro ao carregar módulos:", err);
          setError("Erro ao carregar módulos.");
        } finally {
          setLoading(false);
        }
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const searchResults = await moduleService.searchModules(searchTerm);
        setModules(searchResults);
      } catch (err) {
        console.error("Erro ao buscar módulos:", err);
        setError("Erro ao buscar módulos.");
        setModules([]);
      } finally {
        setLoading(false);
      }
    };

    const debounceTimeout = setTimeout(() => {
      handleSearchEffect();
    }, 500);

    return () => clearTimeout(debounceTimeout);
  }, [searchTerm, selectedCategory]);

  // Filtrar módulos com base nos filtros de idade selecionados
  const filteredModules = modules.filter(module => {
    // Mapear age_group da API para os filtros locais
    // A API está retornando formatos como "5-7", "8-10", etc.
    const ageGroupMap: { [key: string]: string } = {
      "5-7": "9-12 anos",    // Mapear para a primeira categoria por enquanto
      "8-10": "9-12 anos",   // Mapear para a primeira categoria
      "9-12": "9-12 anos",
      "13-15": "13-15 anos",
      "9-12 anos": "9-12 anos",
      "13-15 anos": "13-15 anos",
      "crianca": "9-12 anos", // fallback caso a API use 'crianca'
      "adolescente": "13-15 anos", // fallback caso a API use 'adolescente'
    };
    
    const mappedAgeGroup = ageGroupMap[module.age_group] || "9-12 anos"; // Default para 9-12 anos
    console.log(`Módulo: ${module.title}, age_group original: ${module.age_group}, mapeado para: ${mappedAgeGroup}`);
    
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
            <Popup 
              ageFilters={ageFilters}
              onAgeFilterChange={handleAgeFilterChange}
            />
          </div>

          <p className="contents-question">
            O que você gostaria de aprender hoje?
          </p>

          <div className="search-container">
            <SearchBar onSearch={setSearchTerm} />
          </div>
        </div>

        <div className="categories-wrapper">
          <Categories 
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
          />
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {loading ? (
          <div className="loading-message">
            Carregando módulos...
          </div>
        ) : (
          <div className="card-grid">
            {filteredModules.map((module) => (
              <CardModule
                key={module.module_id}
                moduleId={module.module_id}
                title={module.title}
                sinopsys={module.sinopsys}
                thumbnail={module.thumbnail}
                ageGroup={module.age_group}
              />
            ))}
            {filteredModules.length === 0 && !loading && (
              <div className="no-modules-message">
                Nenhum módulo encontrado para os critérios selecionados.
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default Contents;
