export interface ContentResponseDto {
  content_id: string;
  text: string;
  image: string;
  template: string;
  video_link: string;
  module_id?: string;
}

export interface ModuleResponseDto {
  title: string;
  contents: ContentResponseDto[];
}

export interface ModuleCardResponseDto {
  module_id: string;
  title: string;
  synopsis: string;
  thumbnail: string;
  age_group: string;
}

type ImageVariant = "left-image" | "right-image";
export interface CreateModulePayload {
  title: string;
  synopsis: string;
  age_group: string[];
  contents: (
    | { type: "TEXT"; text: string }
    | { type: "IMAGE_TEXT"; text: string; variant: ImageVariant; imageUrl: string }
  )[];
  thumbnail: string;
}