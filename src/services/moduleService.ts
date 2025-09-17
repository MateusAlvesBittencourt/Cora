import type { ModuleCardResponseDto, ModuleResponseDto } from '../types/module';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

class ModuleService {
  private async fetchData<T>(url: string): Promise<T> {
    try {
      console.log(`Fazendo requisição para: ${API_BASE_URL}${url}`);
      
      const response = await fetch(`${API_BASE_URL}${url}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        mode: 'cors', // Permitir CORS
      });
      
      console.log(`Response status: ${response.status}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Dados recebidos:', data);
      return data;
    } catch (error) {
      console.error('API call failed:', error);
      throw error;
    }
  }

  async getRecentModules(): Promise<ModuleCardResponseDto[]> {
    return this.fetchData<ModuleCardResponseDto[]>('/module/recents');
  }

  async getPopularModules(): Promise<ModuleCardResponseDto[]> {
    return this.fetchData<ModuleCardResponseDto[]>('/module/popular');
  }

  async getRecommendedModules(): Promise<ModuleCardResponseDto[]> {
    return this.fetchData<ModuleCardResponseDto[]>('/module/recommended');
  }

  async searchModules(keyword: string): Promise<ModuleCardResponseDto[]> {
    const encodedKeyword = encodeURIComponent(keyword);
    return this.fetchData<ModuleCardResponseDto[]>(`/module/search?keyword=${encodedKeyword}`);
  }

  async getModuleById(id: string): Promise<ModuleResponseDto> {
    return this.fetchData<ModuleResponseDto>(`/module/id/${id}`);
  }
}

export default new ModuleService();