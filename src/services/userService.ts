const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

class UserService {
  private getAuthToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  async getProfile() {
    const token = this.getAuthToken();
    if (!token) throw new Error('Authentication required');

    const res = await fetch(`${API_BASE_URL}/user/me`, {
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

  async updateProfile(payload: { name?: string; phone?: string; email?: string; }) {
    const token = this.getAuthToken();
    if (!token) throw new Error('Authentication required');

    const res = await fetch(`${API_BASE_URL}/user/me`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      mode: 'cors',
      body: JSON.stringify(payload),
    });

    const json = await res.json().catch(() => null);
    if (!res.ok) throw new Error(json?.message || `HTTP error ${res.status}`);
    return json;
  }

  async deleteAccount() {
    const token = this.getAuthToken();
    if (!token) throw new Error('Authentication required');

    const res = await fetch(`${API_BASE_URL}/user/me`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      mode: 'cors',
    });

    if (!res.ok) {
      const json = await res.json().catch(() => null);
      throw new Error(json?.message || `HTTP error ${res.status}`);
    }

    return true;
  }
}

export default new UserService();
