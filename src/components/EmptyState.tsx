import React from "react";
import "../styles/EmptyState.css";

interface EmptyStateProps {
  icon?: string;
  title: string;
  description: string;
  suggestions?: string[];
  type?: "empty" | "search" | "error";
}

const EmptyState: React.FC<EmptyStateProps> = ({
  icon = "📚",
  title,
  description,
  suggestions = [],
  type = "empty",
}) => {
  const getContainerClass = () => {
    switch (type) {
      case "error":
        return "empty-state-container error";
      case "search":
        return "empty-state-container search";
      default:
        return "empty-state-container";
    }
  };

  return (
    <div className={getContainerClass()}>
      <div className="empty-state-message">
        <div className="empty-state-icon">{icon}</div>
        <h3>{title}</h3>
        <p>{description}</p>
        {suggestions.length > 0 && (
          <div className="empty-state-suggestions"></div>
        )}
      </div>
    </div>
  );
};

export default EmptyState;
