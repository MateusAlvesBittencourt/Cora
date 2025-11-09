import type { CreateSpecialistPayload } from "../types/specialistPayload";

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

  async getSpecialistById(id: string) {
    const token = this.getAuthToken();
    if (!token) throw new Error("Authentication required");

    const response = await fetch(`${API_URL}/user/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await response.json().catch(() => null);

    if (!response.ok) {
      const message =
        result?.message ||
        result?.error ||
        `Erro ${response.status}: ${response.statusText}`;
      console.error("Erro ao buscar especialista:", message);
      throw new Error(message);
    }

    return result;
  }

  async updateSpecialist(id: string, data: Partial<CreateSpecialistPayload>) {
    const token = this.getAuthToken();
    if (!token) throw new Error("Authentication required");

    const response = await fetch(`${API_URL}/user/${id}`, {
      method: "PUT",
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
      console.error("Erro ao atualizar especialista:", message);
      throw new Error(message);
    }

    return result;
  }

  async deleteSpecialist(id: string) {
    const token = this.getAuthToken();
    if (!token) throw new Error("Authentication required");

    const response = await fetch(`${API_URL}/user/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const result = await response.json().catch(() => null);
      const message =
        result?.message ||
        result?.error ||
        `Erro ${response.status}: ${response.statusText}`;
      console.error("Erro ao excluir especialista:", message);
      throw new Error(message);
    }

    return true;
  }
}

export default new SpecialistService();
