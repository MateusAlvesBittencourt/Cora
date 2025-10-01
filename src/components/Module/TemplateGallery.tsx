"use client";

import { useState } from "react";
import type React from "react";
import styled, { keyframes } from "styled-components";
import {
  Type,
  ImageIcon,
  List,
  Quote,
  Lightbulb,
  X,
  Layout,
  ArrowLeft,
} from "lucide-react";

const slideUp = keyframes`
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
`;
const slideDown = keyframes`
  from { transform: translateY(0); }
  to { transform: translateY(100%); }
`;

const FullScreenContainer = styled.div<{ isOpen: boolean; isClosing: boolean }>`
  position: fixed;
  inset: 0;
  z-index: 50;
  background: linear-gradient(135deg, #7dd3fc 0%, #93c5fd 100%);
  display: ${(props) => (props.isOpen ? "flex" : "none")};
  flex-direction: column;
  animation: ${(props) => (props.isClosing ? slideDown : slideUp)} 0.3s ease-out;
  overflow: hidden;
`;

const ScreenHeader = styled.div`
  padding: 1.25rem 2rem;
  background: transparent;
  position: sticky;
  top: 0;
  z-index: 10;
`;

const HeaderContent = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const BackButton = styled.button`
  background: rgba(255, 255, 255, 0.2);
  border: none;
  padding: 1rem;
  border-radius: 1.25rem;
  cursor: pointer;
  color: white;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  backdrop-filter: blur(10px);

  &:hover {
    background: rgba(255, 255, 255, 0.3);
    transform: translateY(-1px);
  }
`;

const HeaderIcon = styled.div`
  width: 3.5rem;
  height: 3.5rem;
  background: #ef4444;
  border-radius: 1.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: 0 4px 20px rgba(239, 68, 68, 0.3);
`;

const HeaderText = styled.div`
  display: flex;
  flex-direction: column;
`;

const Title = styled.h2`
  font-size: 2rem;
  font-weight: 800;
  color: white;
  margin: 0;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);

  @media (min-width: 640px) {
    font-size: 2.25rem;
  }
`;

const Description = styled.p`
  font-size: 1.125rem;
  color: rgba(255, 255, 255, 0.85);
  margin: 0;

  @media (min-width: 640px) {
    font-size: 1.25rem;
  }
`;

const CloseButton = styled.button`
  background: rgba(255, 255, 255, 0.2);
  border: none;
  padding: 1rem;
  border-radius: 1.25rem;
  cursor: pointer;
  color: white;
  transition: all 0.2s;
  backdrop-filter: blur(10px);

  &:hover {
    background: rgba(255, 255, 255, 0.3);
    transform: translateY(-1px);
  }

  @media (min-width: 640px) {
    display: none;
  }
`;

/* =========================
   Body
========================= */
const Content = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 0 2rem 2rem;
  overflow-y: auto;
`;

const Categories = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 2.25rem;
  padding-bottom: 0;
  overflow: visible;
`;

const CategoryButton = styled.button.withConfig({
  shouldForwardProp: (prop) => prop !== "active",
})<{ active: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  border-radius: 1.25rem;
  border: none;
  cursor: pointer;
  white-space: nowrap;
  font-size: 1rem;
  font-weight: 700;
  transition: all 0.2s;
  backdrop-filter: blur(10px);

  ${(props) =>
    props.active
      ? `
    background: white;
    color: #1f2937;
    box-shadow: 0 6px 24px rgba(255, 255, 255, 0.35);
    transform: translateY(-1px);
  `
      : `
    background: rgba(255, 255, 255, 0.25);
    color: white;

    &:hover {
      background: rgba(255, 255, 255, 0.35);
      transform: translateY(-1px);
    }
  `}

  span {
    display: none;
    @media (min-width: 640px) {
      display: inline;
    }
  }
`;

const TemplatesGrid = styled.div`
  flex: 1;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 2rem;
  padding-bottom: 2rem;

  @media (min-width: 640px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (min-width: 1024px) {
    grid-template-columns: repeat(3, 1fr);
  }
`;

const TemplateCard = styled.div.withConfig({
  shouldForwardProp: (prop) => prop !== "available" && prop !== "colorIndex",
})<{ available: boolean; colorIndex: number }>`
  background: white;
  border-radius: 1.75rem;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 10px 36px rgba(0, 0, 0, 0.1);
  overflow: hidden;

  ${(props) =>
    props.available
      ? `
    &:hover {
      transform: translateY(-8px);
      box-shadow: 0 22px 44px rgba(0, 0, 0, 0.16);
    }
  `
      : `
    opacity: 0.7;
    cursor: not-allowed;
  `}
`;

const CardHeader = styled.div<{ colorIndex: number }>`
  padding: 2rem 2rem 1.25rem;
  background: ${(props) => {
    const colors = [
      "linear-gradient(135deg, #10b981, #059669)", // green
      "linear-gradient(135deg, #f59e0b, #d97706)", // yellow
      "linear-gradient(135deg, #ef4444, #dc2626)", // red
      "linear-gradient(135deg, #ec4899, #db2777)", // pink
      "linear-gradient(135deg, #3b82f6, #2563eb)", // blue
    ];
    return colors[props.colorIndex % colors.length];
  }};
  color: white;
`;

const CardHeaderContent = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const CardHeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 1.25rem;
`;

const CardIcon = styled.div.withConfig({
  shouldForwardProp: (prop) => prop !== "available",
})<{ available: boolean }>`
  width: 3.5rem;
  height: 3.5rem;
  border-radius: 1.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.22);
  backdrop-filter: blur(10px);

  ${(props) =>
    props.available ? `color: white;` : `color: rgba(255, 255, 255, 0.55);`}
`;

const CardTitleContainer = styled.div`
  display: flex;
  flex-direction: column;
`;

const CardTitle = styled.h3`
  font-size: 1.375rem;
  font-weight: 800;
  color: white;
  margin: 0;

  @media (min-width: 1024px) {
    font-size: 1.75rem;
  }
`;

const Badge = styled.span`
  background: rgba(255, 255, 255, 0.22);
  color: white;
  font-size: 0.85rem;
  font-weight: 800;
  padding: 0.35rem 0.85rem;
  border-radius: 0.6rem;
  margin-top: 0.6rem;
  width: fit-content;
  backdrop-filter: blur(10px);
`;

const CardDescription = styled.p`
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.92);
  margin: 0.85rem 0 0;
  line-height: 1.5;
`;

const CardContent = styled.div`
  padding: 0 2rem 2rem;
`;

const Preview = styled.div`
  background: #f8fafc;
  padding: 1.25rem;
  border-radius: 1.25rem;
  margin-bottom: 1.25rem;
  border: 3px solid #e2e8f0;
`;

const VariantsSection = styled.div`
  margin-top: 1.25rem;
`;

const VariantsHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
`;

const VariantsLabel = styled.span`
  font-size: 1rem;
  font-weight: 800;
  color: #374151;
`;

const VariantsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const VariantItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  background: #f8fafc;
  border: 3px solid #e2e8f0;
  border-radius: 0.9rem;
  transition: all 0.2s;

  &:hover {
    background: #f1f5f9;
    border-color: #cbd5e1;
  }
`;

const VariantContent = styled.div`
  display: flex;
  align-items: center;
  gap: 1.25rem;
  width: 100%;
`;

const SwitchComponent = styled.input`
  width: 3.75rem;
  height: 2rem;
  background: #e2e8f0;
  border-radius: 1.25rem;
  position: relative;
  appearance: none;
  cursor: pointer;
  transition: background-color 0.2s;

  &:checked {
    background: #ec4899;
  }

  &::before {
    content: "";
    position: absolute;
    width: 1.75rem;
    height: 1.75rem;
    border-radius: 50%;
    background: white;
    top: 0.125rem;
    left: 0.125rem;
    transition: transform 0.2s;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }

  &:checked::before {
    transform: translateX(1.5rem);
  }
`;

const VariantName = styled.span`
  font-size: 1rem;
  font-weight: 800;
  color: #374151;
`;

interface TemplateGalleryProps {
  isOpen: boolean;
  onClose: () => void;
  onTemplateSelect: (templateId: string, variantId?: string) => void;
}

interface Template {
  id: string;
  name: string;
  description: string;
  category: "text" | "image-text" | "lists" | "tips" | "quotes";
  icon: React.ReactNode;
  preview: React.ReactNode;
  variants?: { id: string; name: string; preview: React.ReactNode }[];
  available: boolean;
}

export function TemplateGallery({
  isOpen,
  onClose,
  onTemplateSelect,
}: TemplateGalleryProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedVariants, setSelectedVariants] = useState<
    Record<string, string>
  >({});
  const [isClosing, setIsClosing] = useState(false);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 300);
  };

  const icon16 = 22; /* was 16 */
  const icon20 = 26; /* was 20 */
  const icon24 = 30; /* was 24 */
  const icon12 = 16; /* was 12 */

  const categories = [
    { id: "all", name: "Todos", icon: <Layout size={icon16} /> },
    { id: "text", name: "Texto", icon: <Type size={icon16} /> },
    {
      id: "image-text",
      name: "Imagem + Texto",
      icon: <ImageIcon size={icon16} />,
    },
    { id: "lists", name: "Listas", icon: <List size={icon16} /> },
    { id: "tips", name: "Dicas", icon: <Lightbulb size={icon16} /> },
    { id: "quotes", name: "Citações", icon: <Quote size={icon16} /> },
  ];

  const templates: Template[] = [
    {
      id: "text-simple",
      name: "Texto Simples",
      description: "Bloco de texto básico para conteúdo geral",
      category: "text",
      icon: <Type size={icon24} />,
      preview: (
        <div
          style={{
            background: "white",
            padding: "1.25rem", // was 1rem
            borderRadius: "0.9rem", // was .75rem
            border: "3px dashed #cbd5e1", // was 2px
            minHeight: "110px", // was 80px
          }}
        >
          <div
            style={{ display: "flex", flexDirection: "column", gap: ".65rem" }}
          >
            <div
              style={{
                height: ".9rem",
                background: "#cbd5e1",
                borderRadius: ".4rem",
                width: "75%",
              }}
            />
            <div
              style={{
                height: ".9rem",
                background: "#cbd5e1",
                borderRadius: ".4rem",
                width: "100%",
              }}
            />
            <div
              style={{
                height: ".9rem",
                background: "#cbd5e1",
                borderRadius: ".4rem",
                width: "66%",
              }}
            />
          </div>
        </div>
      ),
      available: true,
    },
    {
      id: "text-heading",
      name: "Texto com Título",
      description: "Texto com título destacado e formatação especial",
      category: "text",
      icon: <Type size={icon24} />,
      preview: (
        <div
          style={{
            background: "white",
            padding: "1.25rem",
            borderRadius: "0.9rem",
            border: "3px dashed #cbd5e1",
            minHeight: "110px",
          }}
        >
          <div
            style={{ display: "flex", flexDirection: "column", gap: ".9rem" }}
          >
            <div
              style={{
                height: "1.2rem",
                background: "#ec4899",
                borderRadius: ".45rem",
                width: "50%",
              }}
            />
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: ".65rem",
              }}
            >
              <div
                style={{
                  height: ".65rem",
                  background: "#cbd5e1",
                  borderRadius: ".3rem",
                  width: "100%",
                }}
              />
              <div
                style={{
                  height: ".65rem",
                  background: "#cbd5e1",
                  borderRadius: ".3rem",
                  width: "75%",
                }}
              />
            </div>
          </div>
        </div>
      ),
      available: true,
    },
    {
      id: "image-text-lr",
      name: "Imagem + Texto",
      description: "Combinação de imagem e texto lado a lado",
      category: "image-text",
      icon: <ImageIcon size={icon24} />,
      preview: (
        <div
          style={{
            background: "white",
            padding: "1.25rem",
            borderRadius: "0.9rem",
            border: "3px dashed #cbd5e1",
            minHeight: "110px",
          }}
        >
          <div style={{ display: "flex", gap: "1rem" }}>
            <div
              style={{
                width: "3.5rem",
                height: "3.5rem",
                background: "#7dd3fc",
                borderRadius: ".6rem",
              }}
            />
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                gap: ".65rem",
              }}
            >
              <div
                style={{
                  height: ".65rem",
                  background: "#cbd5e1",
                  borderRadius: ".3rem",
                  width: "100%",
                }}
              />
              <div
                style={{
                  height: ".65rem",
                  background: "#cbd5e1",
                  borderRadius: ".3rem",
                  width: "66%",
                }}
              />
            </div>
          </div>
        </div>
      ),
      variants: [
        {
          id: "left-image",
          name: "Imagem à Esquerda",
          preview: (
            <div style={{ display: "flex", gap: ".75rem" }}>
              <div
                style={{
                  width: "2.25rem",
                  height: "2.25rem",
                  background: "#7dd3fc",
                  borderRadius: ".45rem",
                }}
              />
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  gap: ".35rem",
                }}
              >
                <div
                  style={{
                    height: ".5rem",
                    background: "#cbd5e1",
                    borderRadius: ".2rem",
                    width: "100%",
                  }}
                />
                <div
                  style={{
                    height: ".5rem",
                    background: "#cbd5e1",
                    borderRadius: ".2rem",
                    width: "66%",
                  }}
                />
              </div>
            </div>
          ),
        },
        {
          id: "right-image",
          name: "Imagem à Direita",
          preview: (
            <div style={{ display: "flex", gap: ".75rem" }}>
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  gap: ".35rem",
                }}
              >
                <div
                  style={{
                    height: ".5rem",
                    background: "#cbd5e1",
                    borderRadius: ".2rem",
                    width: "100%",
                  }}
                />
                <div
                  style={{
                    height: ".5rem",
                    background: "#cbd5e1",
                    borderRadius: ".2rem",
                    width: "66%",
                  }}
                />
              </div>
              <div
                style={{
                  width: "2.25rem",
                  height: "2.25rem",
                  background: "#7dd3fc",
                  borderRadius: ".45rem",
                }}
              />
            </div>
          ),
        },
      ],
      available: true,
    },
    {
      id: "list-bullets",
      name: "Lista com Marcadores",
      description: "Lista organizada com marcadores visuais",
      category: "lists",
      icon: <List size={icon24} />,
      preview: (
        <div
          style={{
            background: "white",
            padding: "1.25rem",
            borderRadius: "0.9rem",
            border: "3px dashed #cbd5e1",
            minHeight: "110px",
            opacity: 0.5,
          }}
        >
          <div
            style={{ display: "flex", flexDirection: "column", gap: ".65rem" }}
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{ display: "flex", alignItems: "center", gap: ".65rem" }}
              >
                <div
                  style={{
                    width: ".65rem",
                    height: ".65rem",
                    background: "#9ca3af",
                    borderRadius: "50%",
                  }}
                />
                <div
                  style={{
                    height: ".65rem",
                    background: "#cbd5e1",
                    borderRadius: ".3rem",
                    width: i === 1 ? "66%" : i === 0 ? "75%" : "80%",
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      ),
      available: false,
    },
    {
      id: "tip-highlight",
      name: "Dica Destacada",
      description: "Caixa de dica com destaque visual especial",
      category: "tips",
      icon: <Lightbulb size={icon24} />,
      preview: (
        <div
          style={{
            background: "white",
            padding: "1.25rem",
            borderRadius: "0.9rem",
            border: "3px dashed #cbd5e1",
            minHeight: "110px",
            opacity: 0.5,
          }}
        >
          <div
            style={{
              background: "#fef08a",
              padding: "1rem",
              borderRadius: "1rem",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: ".65rem",
                marginBottom: ".65rem",
              }}
            >
              <Lightbulb size={icon12} style={{ color: "#f59e0b" }} />
              <div
                style={{
                  height: ".65rem",
                  background: "#fbbf24",
                  borderRadius: ".3rem",
                  width: "33%",
                }}
              />
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: ".35rem",
              }}
            >
              <div
                style={{
                  height: ".5rem",
                  background: "#cbd5e1",
                  borderRadius: ".2rem",
                  width: "100%",
                }}
              />
              <div
                style={{
                  height: ".5rem",
                  background: "#cbd5e1",
                  borderRadius: ".2rem",
                  width: "66%",
                }}
              />
            </div>
          </div>
        </div>
      ),
      available: false,
    },
    {
      id: "quote-styled",
      name: "Citação Estilizada",
      description: "Citação com formatação especial e aspas",
      category: "quotes",
      icon: <Quote size={icon24} />,
      preview: (
        <div
          style={{
            background: "white",
            padding: "1.25rem",
            borderRadius: "0.9rem",
            border: "3px dashed #cbd5e1",
            minHeight: "110px",
            opacity: 0.5,
          }}
        >
          <div style={{ borderLeft: "5px solid #cbd5e1", paddingLeft: "1rem" }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: ".65rem",
              }}
            >
              <div
                style={{
                  height: ".65rem",
                  background: "#cbd5e1",
                  borderRadius: ".3rem",
                  width: "100%",
                }}
              />
              <div
                style={{
                  height: ".65rem",
                  background: "#cbd5e1",
                  borderRadius: ".3rem",
                  width: "75%",
                }}
              />
              <div
                style={{
                  height: ".5rem",
                  background: "#9ca3af",
                  borderRadius: ".2rem",
                  width: "33%",
                  marginTop: ".65rem",
                }}
              />
            </div>
          </div>
        </div>
      ),
      available: false,
    },
  ];

  const filteredTemplates =
    selectedCategory === "all"
      ? templates
      : templates.filter((template) => template.category === selectedCategory);

  const handleVariantChange = (templateId: string, variantId: string) => {
    setSelectedVariants((prev) => ({ ...prev, [templateId]: variantId }));
  };

  const handleTemplateSelect = (template: Template) => {
    if (!template.available) return;
    const variantId =
      template.variants && selectedVariants[template.id]
        ? selectedVariants[template.id]
        : template.variants?.[0]?.id;
    onTemplateSelect(template.id, variantId);
    handleClose();
  };

  return (
    <FullScreenContainer isOpen={isOpen} isClosing={isClosing}>
      <ScreenHeader>
        <HeaderContent>
          <HeaderLeft>
            <BackButton onClick={handleClose}>
              <ArrowLeft size={icon20} />
              <span style={{ display: "none" }}>Voltar</span>
            </BackButton>
            <HeaderIcon>
              <svg
                width={22}
                height={22}
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </HeaderIcon>
            <HeaderText>
              <Title>Galeria de Templates</Title>
              <Description>
                Escolha um template para adicionar ao seu card
              </Description>
            </HeaderText>
          </HeaderLeft>
          <CloseButton onClick={handleClose}>
            <X size={icon20} />
          </CloseButton>
        </HeaderContent>
      </ScreenHeader>

      <Content>
        <Categories>
          {categories.map((category) => (
            <CategoryButton
              key={category.id}
              active={selectedCategory === category.id}
              onClick={() => setSelectedCategory(category.id)}
            >
              {category.icon}
              <span>{category.name}</span>
            </CategoryButton>
          ))}
        </Categories>

        <TemplatesGrid>
          <Grid>
            {filteredTemplates.map((template, index) => (
              <TemplateCard
                key={template.id}
                available={template.available}
                colorIndex={index}
                role="button"
                tabIndex={0}
                onClick={() => handleTemplateSelect(template)}
                onKeyDown={(e) =>
                  (e.key === "Enter" || e.key === " ") &&
                  handleTemplateSelect(template)
                }
              >
                <CardHeader colorIndex={index}>
                  <CardHeaderContent>
                    <CardHeaderLeft>
                      <CardIcon available={template.available}>
                        {template.icon}
                      </CardIcon>
                      <CardTitleContainer>
                        <CardTitle>{template.name}</CardTitle>
                        {!template.available && <Badge>Em breve</Badge>}
                      </CardTitleContainer>
                    </CardHeaderLeft>
                  </CardHeaderContent>
                  <CardDescription>{template.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Preview>{template.preview}</Preview>

                  {template.variants && template.available && (
                    <VariantsSection>
                      <VariantsHeader>
                        <VariantsLabel>Variações:</VariantsLabel>
                      </VariantsHeader>
                      <VariantsList>
                        {template.variants.map((variant) => (
                          <VariantItem key={variant.id}>
                            <VariantContent>
                              <SwitchComponent
                                type="checkbox"
                                checked={
                                  selectedVariants[template.id] === variant.id
                                }
                                onChange={(e) => {
                                  if (e.target.checked)
                                    handleVariantChange(
                                      template.id,
                                      variant.id
                                    );
                                }}
                              />
                              <div>
                                <VariantName>{variant.name}</VariantName>
                                <div style={{ marginTop: ".35rem" }}>
                                  {variant.preview}
                                </div>
                              </div>
                            </VariantContent>
                          </VariantItem>
                        ))}
                      </VariantsList>
                    </VariantsSection>
                  )}
                </CardContent>
              </TemplateCard>
            ))}
          </Grid>
        </TemplatesGrid>
      </Content>
    </FullScreenContainer>
  );
}
