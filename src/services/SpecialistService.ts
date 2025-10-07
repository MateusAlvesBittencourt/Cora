const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export interface CreateSpecialistPayload {
  name: string;
  email: string;
  password: string;
  user_type: "specialist";
  profile_picture?: string;
  specialist_profile: {
    specialty: string;
    description: string;
    council_number: string;
  };
}

class SpecialistService {
  private getAuthToken(): string | null {
    return localStorage.getItem("accessToken");
  }

  async createSpecialist(data: CreateSpecialistPayload) {
    console.log("CAIU NA SERVICE DA CHAMADA DA API");

    const token = this.getAuthToken();
    console.log("Token:", token);
    if (!token) {
      throw new Error("Authentication required");
    }

    const response = await fetch(`${API_URL}/users/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Erro ao criar especialista:", errorText);
      throw new Error(`Erro ao criar especialista: ${response.status}`);
    }

    return response.json();
  }
}

export default new SpecialistService();
