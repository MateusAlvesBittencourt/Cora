import React, { useState } from "react";
import "../../styles/Categories.css";

interface CategoriesProps {
  selectedCategory?: "Para você" | "Recentes" | "Populares";
  onCategoryChange?: (category: "Para você" | "Recentes" | "Populares") => void;
}

export const Categories: React.FC<CategoriesProps> = ({
  selectedCategory: propSelectedCategory,
  onCategoryChange,
}) => {
  const [localSelectedCategory, setLocalSelectedCategory] =
    useState("Populares");
  const abaSelecionada = propSelectedCategory || localSelectedCategory;

  const abas: Array<"Para você" | "Recentes" | "Populares"> = [
    "Para você",
    "Recentes",
    "Populares",
  ];

  const handleCategorySelect = (
    aba: "Para você" | "Recentes" | "Populares",
  ) => {
    if (onCategoryChange) {
      onCategoryChange(aba);
    } else {
      setLocalSelectedCategory(aba);
    }
  };

  return (
    <div className="categories-container">
      <h1 className="categories-title">Categorias</h1>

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
