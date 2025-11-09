import type { UserResponseDto } from '../types/user';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

class UserService {
  private async fetchData<T>(url: string, options?: RequestInit): Promise<T> {
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch(`${API_BASE_URL}${url}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        mode: 'cors',
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('❌ User API call failed:', error);
      throw error;
    }
  }

  async getCurrentUser(): Promise<UserResponseDto> {
    return this.fetchData<UserResponseDto>('/user');
  }
}

export default new UserService();