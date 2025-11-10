import type { CreateSpecialistPayload } from "../types/specialistPayload";
import type { SpecialistsListResponse, Specialist } from "../types/specialist";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

class SpecialistService {
  private getAuthToken(): string | null {
    return localStorage.getItem("accessToken");
  }

  async createSpecialist(data: CreateSpecialistPayload) {

    const token = this.getAuthToken();
    
    if (!token) {
      throw new Error("Authentication required");
    }

    const response = await fetch(`${API_URL}/user/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    const result = await response.json().catch(() => null);

    if (!response.ok) {
        const message =
        result?.message ||
        result?.error ||
        `Erro ${response.status}: ${response.statusText}`;
        console.error("Erro ao criar especialista:", message);
        throw new Error(message);
    }
     return result;
  }

  private async fetchData<T>(url: string): Promise<T> {
    try {
      const token = this.getAuthToken();
      if (!token) throw new Error('Authentication required');

      const response = await fetch(`${API_URL}${url}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        mode: 'cors',
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data as T;
    } catch (err) {
      console.error('❌ Specialist API call failed:', err);
      throw err;
    }
  }

  async getSpecialists(params?: {
    search?: string;
    cursor?: string | null;
    take?: number;
  }): Promise<SpecialistsListResponse> {
    const q = new URLSearchParams();
    if (params?.search) q.append('search', params.search);
    if (params?.cursor) q.append('cursor', params.cursor);
    if (params?.take) q.append('take', String(params.take));
    const url = `/specialists${q.toString() ? `?${q.toString()}` : ''}`;
    try {
      return await this.fetchData<SpecialistsListResponse>(url);
    } catch {
      console.warn('Using mock specialists data due to API failure.');
      return this.createMockResponse(params);
    }
  }

  async updateSpecialist(id: string, data: Partial<Specialist>): Promise<Specialist> {
    const token = this.getAuthToken();
    if (!token) {
      console.warn('No auth token found; running mock update');
      return { ...(data as Specialist), user_id: id } as Specialist;
    }

    try {
      const response = await fetch(`${API_URL}/specialists/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return result as Specialist;
    } catch {
      return { ...(data as Specialist), user_id: id } as Specialist;
    }
  }

  private createMockSpecialists(total = 12): Specialist[] {
    const specialties = [
      'Psicólogo',
      'Pediatra',
      'Neurologista',
      'Psiquiatra',
      'Fonoaudiólogo',
    ];

    const list: Specialist[] = [];
    for (let i = 1; i <= total; i++) {
      const specialty = specialties[i % specialties.length];
      list.push({
        user_id: `sp-${i}`,
        name: `João Vitor ${i}`,
        email: `joao${i}@example.com`,
        profile_picture: null,
        specialist_profile: {
          specialty,
          description:
            'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean venenatis lorem et faucibus fermentum.',
          council_number: `CRP-${1000 + i}`,
        },
      });
    }
    return list;
  }

  private createMockResponse(params?: { search?: string; cursor?: string | null; take?: number; }): SpecialistsListResponse {
    const all = this.createMockSpecialists(18);
    const take = params?.take ?? 5;
    let start = 0;
    if (params?.cursor) {
      const parsed = parseInt(params.cursor, 10);
      if (!Number.isNaN(parsed) && parsed >= 0) start = parsed;
    }

    const filtered = params?.search
      ? all.filter((s) => {
          const q = params.search!.toLowerCase();
          return (
            s.name.toLowerCase().includes(q) ||
            s.specialist_profile.specialty.toLowerCase().includes(q) ||
            s.specialist_profile.description.toLowerCase().includes(q)
          );
        })
      : all;

    const page = filtered.slice(start, start + take);
    const next = start + take < filtered.length ? String(start + take) : null;

    return {
      data: page,
      nextCursor: next,
    };
  }
}

export default new SpecialistService();
