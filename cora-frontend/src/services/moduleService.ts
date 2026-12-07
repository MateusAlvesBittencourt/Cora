import type { ModuleCardRequestDto, ModuleCardResponseDto } from "../types/module";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

class ModuleService {
  private async fetchData<T>(url: string): Promise<T> {
    try {
      const token = this.getAuthToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch(`${API_BASE_URL}${url}`, {
        method: "GET",
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        mode: "cors",
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("❌ API call failed:", error);
      throw error;
    }
  }

  // Helper para obter token de autenticação
  private getAuthToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  async createModule(payload: ModuleCardRequestDto): Promise<ModuleCardResponseDto> {
    const token = this.getAuthToken();
    if (!token) throw new Error("Authentication required");

    const res = await fetch(`${API_BASE_URL}/module/create`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      mode: "cors",
    });

    if (!res.ok) {
      const msg = await res.text().catch(() => "");
      throw new Error(`Create module failed: ${res.status} ${msg}`);
    }

    return (await res.json()) as ModuleCardResponseDto;
  }

  async getRecentModules(ageGroups?: string[]): Promise<ModuleCardResponseDto[]> {
    let url = '/module/recents';
    if (ageGroups && ageGroups.length > 0) {
      const ageGroupsParam = ageGroups.join(',');
      url += `?age_group=${encodeURIComponent(ageGroupsParam)}`;
    }
    return this.fetchData<ModuleCardResponseDto[]>(url);
  }

  async getPopularModules(ageGroups?: string[]): Promise<ModuleCardResponseDto[]> {
    let url = '/module/popular';
    if (ageGroups && ageGroups.length > 0) {
      const ageGroupsParam = ageGroups.join(',');
      url += `?age_group=${encodeURIComponent(ageGroupsParam)}`;
    }
    return this.fetchData<ModuleCardResponseDto[]>(url);
  }

  async getRecommendedModules(ageGroups?: string[]): Promise<ModuleCardResponseDto[]> {
    let url = '/module/recommended';
    if (ageGroups && ageGroups.length > 0) {
      const ageGroupsParam = ageGroups.join(',');
      url += `?age_group=${encodeURIComponent(ageGroupsParam)}`;
    }
    return this.fetchData<ModuleCardResponseDto[]>(url);
  }

  async searchModules(keyword: string, ageGroups?: string[]): Promise<ModuleCardResponseDto[]> {
    const params = new URLSearchParams();
    params.append('keyword', keyword);

    if (ageGroups && ageGroups.length > 0) {
      params.append('age_group', ageGroups.join(','));
    }

    return this.fetchData<ModuleCardResponseDto[]>(`/module/search?${params.toString()}`);
  }

  async getModuleById(id: string): Promise<any> {
    return this.fetchData<any>(`/module/id/${id}`);
  }

  async updateModule(id: string, payload: any): Promise<any> {
    const token = this.getAuthToken();
    if (!token) throw new Error("Authentication required");

    const res = await fetch(`${API_BASE_URL}/module/id/${id}`, {
      method: "PATCH",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      mode: "cors",
    });

    if (!res.ok) {
      const msg = await res.text().catch(() => "");
      throw new Error(`Update module failed: ${res.status} ${msg}`);
    }

    return (await res.json()) as any;
  }

  async deleteModule(id: string): Promise<{ message: string; statusCode: number }> {
    const token = this.getAuthToken();
    if (!token) throw new Error("Authentication required");

    const res = await fetch(`${API_BASE_URL}/module/id/${id}`, {
      method: "DELETE",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      mode: "cors",
    });

    if (!res.ok) {
      const msg = await res.text().catch(() => "");
      throw new Error(`Delete module failed: ${res.status} ${msg}`);
    }

    return (await res.json()) as { message: string; statusCode: number };
  }
}

export default new ModuleService();
