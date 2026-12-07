import React, { useState } from "react";
import "../../styles/Categories.css";

type ContentCategory = "Para você" | "Recentes" | "Populares";

type ForumCategory = "Todas" | "Recentes" | "Suas perguntas";

interface CategoriesProps {
  selectedCategory?: ContentCategory | ForumCategory;
  onCategoryChange?: (category: ContentCategory | ForumCategory) => void;
  type?: "content" | "forum";
  showTitle?: boolean;
}

export const Categories: React.FC<CategoriesProps> = ({
  selectedCategory: propSelectedCategory,
  onCategoryChange,
  type = "content",
  showTitle = true,
}) => {
  const [localSelectedCategory, setLocalSelectedCategory] =
    useState(type === "forum" ? "Todas" : "Populares");
  const abaSelecionada = propSelectedCategory || localSelectedCategory;

  const contentTabs: ContentCategory[] = [
    "Para você",
    "Recentes", 
    "Populares",
  ];

  const forumTabs: ForumCategory[] = [
    "Todas",
    "Recentes",
    "Suas perguntas",
  ];

  const abas = type === "forum" ? forumTabs : contentTabs;

  const handleCategorySelect = (
    aba: ContentCategory | ForumCategory,
  ) => {
    if (onCategoryChange) {
      onCategoryChange(aba);
    } else {
      setLocalSelectedCategory(aba);
    }
  };

  return (
    <div className="categories-container">
      {showTitle && <h1 className="categories-title">Categorias</h1>}

      <div className="categories-tabs">
        {abas.map((aba) => (
          <div
            key={aba}
            className={`category-tab ${
              abaSelecionada === aba ? "active" : "inactive"
            }`}
            onClick={() => handleCategorySelect(aba)}
          >
            {aba}
          </div>
        ))}
      </div>
    </div>
  );
};
