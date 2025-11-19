import type { CreateSpecialistPayload } from "../types/specialistPayload";
import type { Specialist } from "../types/specialist";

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
        Authorization: `Bearer ${token}`,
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
      if (!token) {
        throw new Error("Authentication required");
      }

      const response = await fetch(`${API_URL}${url}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        mode: "cors",
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data as T;
    } catch (err) {
      console.error("❌ Specialist API call failed:", err);
      throw err;
    }
  }

  async getSpecialists(params?: {
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<Specialist[]> {
    const query = new URLSearchParams();
    if (params?.search) query.append("search", params.search);
    if (params?.page) query.append("page", String(params.page));
    if (params?.limit) query.append("limit", String(params.limit));

    const url = `/specialists${query.toString() ? `?${query.toString()}` : ""}`;

    const token = this.getAuthToken();
    if (!token) {
      throw new Error("Authentication required");
    }

    const response = await fetch(`${API_URL}${url}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      mode: "cors",
    });

    if (response.status === 204) {
      return [];
    }

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json().catch(() => [] as Specialist[]);
    return (data || []) as Specialist[];
  }

  // 🔹 GET /specialists/:id
  async getSpecialistById(id: string): Promise<any> {
    return this.fetchData<Specialist>(`/specialists/${id}`);
  }

  async updateSpecialist(
    id: string,
    data: Partial<Specialist>
  ): Promise<Specialist> {
    const token = this.getAuthToken();
    if (!token) {
      console.warn("No auth token found; running mock update");
      return { ...(data as Specialist), user_id: id } as Specialist;
    }

    try {
      const response = await fetch(`${API_URL}/specialists/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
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

  async deleteSpecialist(id: string): Promise<void> {
    const token = this.getAuthToken();
    if (!token) {
      throw new Error("Authentication required");
    }

    const response = await fetch(`${API_URL}/specialists/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      mode: "cors",
    });

    if (response.status === 204) {
      return;
    }

    if (!response.ok) {
      const result = await response.json().catch(() => null);
      const message =
        result?.message ||
        result?.error ||
        `HTTP error! status: ${response.status}`;
      throw new Error(message);
    }
  }
}

export default new SpecialistService();
