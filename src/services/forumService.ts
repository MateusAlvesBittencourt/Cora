import type { ForumPostsResponse } from "../types/forum";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

class ForumService {
  private getAuthToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  private async fetchData<T>(url: string): Promise<T> {
    try {
      const token = this.getAuthToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch(`${API_BASE_URL}${url}`, {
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
      console.error('❌ Forum API call failed:', err);
      throw err;
    }
  }

  async getPosts(params?: {
    search?: string;
    filter?: 'all' | 'recent' | 'mine';
    keywords?: string[];
    orderBy?: 'date' | 'title';
    cursor?: string | null;
    take?: number;
  }): Promise<ForumPostsResponse> {
    const query = new URLSearchParams();
    if (params?.search) query.append('search', params.search);
    if (params?.filter) query.append('filter', params.filter);
    if (params?.keywords && params.keywords.length > 0) query.append('keywords', params.keywords.join(','));
    if (params?.orderBy) query.append('orderBy', params.orderBy);
    if (params?.cursor) query.append('cursor', params.cursor);
    if (params?.take) query.append('take', String(params.take));

    const url = `/forum${query.toString() ? `?${query.toString()}` : ''}`;
    return this.fetchData<ForumPostsResponse>(url);
  }
}

export default new ForumService();
