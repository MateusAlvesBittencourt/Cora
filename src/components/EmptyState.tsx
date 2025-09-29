import React from "react";
import "../styles/EmptyState.css";

/**
 * Componente reutilizável para exibir estados vazios com mensagens amigáveis
 *
 * @example
 * // Estado vazio básico
 * <EmptyState
 *   title="Nenhum item encontrado"
 *   description="Não há itens para exibir no momento."
 * />
 *
 * @example
 * // Estado de busca sem resultados
 * <EmptyState
 *   icon="🔍"
 *   title="Nenhum resultado encontrado"
 *   description="Não encontramos nada para sua busca."
 *   type="search"
 *   suggestions={["Verificar ortografia", "Usar termos diferentes"]}
 * />
 *
 * @example
 * // Estado de erro
 * <EmptyState
 *   icon="⚠️"
 *   title="Erro ao carregar"
 *   description="Não foi possível carregar os dados."
 *   type="error"
 * />
 */

interface EmptyStateProps {
  /** Ícone a ser exibido (emoji ou caractere) */
  icon?: string;
  /** Título principal da mensagem */
  title: string;
  /** Descrição detalhada */
  description: string;
  /** Lista de sugestões para o usuário */
  suggestions?: string[];
  /** Tipo visual do estado para diferentes estilos */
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
          <div className="empty-state-suggestions">
            <p>Que tal tentar:</p>
            <ul>
              {suggestions.map((suggestion, index) => (
                <li key={index}>{suggestion}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmptyState;
