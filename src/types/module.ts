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
