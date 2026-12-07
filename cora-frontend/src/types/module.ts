// Corrige: no backend age_group é array
export interface ModuleCardResponseDto {
  module_id: string;
  title: string;
  synopsis: string;
  thumbnail: string;
  age_group: string[]; // <-- antes estava string
}

// Tipos compatíveis com o backend (DTO de create)
export type BackendTemplate = "TEXT" | "TEXT_HEADING" | "IMAGE_TEXT" | "VIDEO_TEXT";
export type ImageVariant = "left-image" | "right-image" | "default";

export interface ContentCreateDto {
  title?: string;
  text?: string;
  image?: string;
  video_link?: string;
  template: BackendTemplate;
  variant: ImageVariant | string;
  block_id: string; // vem do id do bloco
}

export interface ModuleCardRequestDto {
  module_id: string;        // backend exige no create
  title: string;
  synopsis: string;
  thumbnail: string;
  age_group: string[];
  contents: ContentCreateDto[];
}
