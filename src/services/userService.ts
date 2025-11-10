const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

class UserService {
  private getAuthToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  private getUserId(): string | null {
    return localStorage.getItem('userId');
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

  async updateProfile(payload: { name?: string; phone?: string; email?: string; }) {
    const token = this.getAuthToken();
    const userId = this.getUserId();
    
    if (!token) throw new Error('Authentication required');
    if (!userId) throw new Error('User ID not found');

    const res = await fetch(`${API_BASE_URL}/user/${userId}`, {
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
    const userId = this.getUserId();
    
    if (!token) throw new Error('Authentication required');
    if (!userId) throw new Error('User ID not found');

    const res = await fetch(`${API_BASE_URL}/user/${userId}`, {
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
