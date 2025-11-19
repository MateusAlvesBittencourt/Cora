// src/services/userService.ts
import type { ChildDto, UserResponseDto } from "../types/user";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

type CreateChildPayload = {
  name: string;
  birth_date: string;
  age_group: string;
};

type CreateUserPayload = {
  name: string;
  email: string;
  password: string;
  user_type: "admin" | "parent" | "specialist";
  profile_picture?: string;
  children?: CreateChildPayload[];
};

class UserService {
  private getAuthToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  private getUserId(): string | null {
    return localStorage.getItem('userId');
  }

  async register(payload: CreateUserPayload): Promise<UserResponseDto> {
    const res = await fetch(`${API_BASE_URL}/user/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      mode: "cors",
      body: JSON.stringify(payload),
    });

    const json = await res.json().catch(() => null);

    if (!res.ok) {
      throw new Error(json?.message || `HTTP error ${res.status}`);
    }
    return json;
  }

  async getProfile() {
    const token = this.getAuthToken();
    const userId = this.getUserId();
    
    if (!token) throw new Error('Authentication required');
    if (!userId) throw new Error('User ID not found');

    const url = `${API_BASE_URL}/user/${userId}`;

    const res = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      mode: 'cors',
    });
    
    if (!res.ok) throw new Error(`HTTP error ${res.status}`);
    
    return res.json();
  }

  async updateProfile(payload: {
    name?: string;
    phone?: string;
    email?: string;
    profile_picture?: string;
  }) {
    const token = this.getAuthToken();
    const userId = this.getUserId();

    if (!token) throw new Error("Authentication required");
    if (!userId) throw new Error("User ID not found");

    const res = await fetch(`${API_BASE_URL}/user/${userId}`, {
      method: 'PATCH',
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      mode: "cors",
      body: JSON.stringify(payload),
    });

    const json = await res.json().catch(() => null);
    if (!res.ok) throw new Error(json?.message || `HTTP error ${res.status}`);
    return json;
  }

  async deleteAccount() {
    const token = this.getAuthToken();
    const userId = this.getUserId();

    if (!token) throw new Error("Authentication required");
    if (!userId) throw new Error("User ID not found");

    const res = await fetch(`${API_BASE_URL}/user/${userId}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      mode: "cors",
    });

    if (!res.ok) {
      const json = await res.json().catch(() => null);
      throw new Error(json?.message || `HTTP error ${res.status}`);
    }

    return true;
  }

  async getCurrentUser(): Promise<UserResponseDto> {
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        throw new Error("No authentication token found");
      }

      const userId = this.getUserId();


      const response = await fetch(`${API_BASE_URL}/user/${userId}`, {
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
      return data;
    } catch (error) {
      console.error("User API call failed:", error);
      throw error;
    }
  }

  async updateChildren(
    children: {
      child_id?: string;
      name: string;
      birth_date: string; // YYYY-MM-DD
    }[]
  ): Promise<ChildDto[]> {
    const token = this.getAuthToken();

    if (!token) throw new Error("Authentication required");

    const res = await fetch(`${API_BASE_URL}/user/children`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      mode: "cors",
      body: JSON.stringify({ children }),
    });

    const json = await res.json().catch(() => null);

    if (!res.ok) {
      throw new Error(json?.message || `HTTP error ${res.status}`);
    }

    return json as ChildDto[];
  }
}

export default new UserService();
