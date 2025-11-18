import type { LoginDto, AccessTokenDto, AuthenticatedUserDto } from '../types/auth';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

class AuthService {
  private async fetchData<T>(url: string, options?: RequestInit): Promise<T> {
    try {
      const response = await fetch(`${API_BASE_URL}${url}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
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
      console.error('Auth API call failed:', error);
      throw error;
    }
  }

  async login(credentials: LoginDto): Promise<AccessTokenDto> {
    return this.fetchData<AccessTokenDto>('/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });
  }

  async validateToken(): Promise<AuthenticatedUserDto> {
    const token = this.getStoredToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    const userData = await this.fetchData<AuthenticatedUserDto>('/auth/token', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    // Salvar o userId no localStorage
    if (userData.userId) {
      localStorage.setItem('userId', userData.userId);
    }

    return userData;
  }

  async testAuth(): Promise<string> {
    const token = this.getStoredToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    return this.fetchData<string>('/auth/testAuth', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });
  }

  storeToken(token: string): void {
    localStorage.setItem('accessToken', token);
  }

  getStoredToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  removeToken(): void {
    localStorage.removeItem('accessToken');
  }

  storeUserType(userType: string): void {
    localStorage.setItem('userType', userType);
  }

  getStoredUserType(): string | null {
    return localStorage.getItem('userType');
  }

  removeUserType(): void {
    localStorage.removeItem('userType');
  }

  storeAuthData(token: string, userType: string): void {
    this.storeToken(token);
    this.storeUserType(userType);
  }

  getStoredAuthData(): { token: string | null; userType: string | null } {
    return {
      token: this.getStoredToken(),
      userType: this.getStoredUserType(),
    };
  }

  removeAllAuthData(): void {
    this.removeToken();
    this.removeUserType();
    localStorage.removeItem('userId');
  }

  async loginAndStore(credentials: LoginDto): Promise<AccessTokenDto> {
    const response = await this.login(credentials);
    this.storeAuthData(response.accessToken, response.userType);
    
    // Validar token para obter e salvar o userId
    try {
      await this.validateToken();
    } catch (error) {
      console.error('Erro ao validar token após login:', error);
    }
    
    return response;
  }

  logout(): void {
    this.removeAllAuthData();
  }

  isAuthenticated(): boolean {
    const { token } = this.getStoredAuthData();
    return !!token;
  }

  getCurrentUserType(): string | null {
    return this.getStoredUserType();
  }

  isUserType(expectedType: string): boolean {
    const userType = this.getStoredUserType();
    return userType === expectedType;
  }

  isParent(): boolean {
    return this.isUserType('parent');
  }

  isSpecialist(): boolean {
    return this.isUserType('specialist');
  }

  isAdmin(): boolean {
    return this.isUserType('admin');
  }

  hasPermission(requiredType: string | string[]): boolean {
    const currentType = this.getCurrentUserType();
    if (!currentType) return false;

    if (Array.isArray(requiredType)) {
      return requiredType.includes(currentType);
    }
    
    return currentType === requiredType;
  }

  private decodeJwtPayload(token: string): any | null {
    try {
      const parts = token.split('.');
      if (parts.length < 2) return null;
      const payload = parts[1];
      // base64url -> base64
      const b64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      // padding
      const pad = b64.length % 4;
      const padded = pad ? b64 + '='.repeat(4 - pad) : b64;
      const json = atob(padded);
      return JSON.parse(json);
    } catch (e) {
      console.error('Falha ao decodificar JWT:', e);
      return null;
    }
  }

  async adminRouteCheck(): Promise<{ allowed: boolean; status?: number; message?: string }> {
    const token = this.getStoredToken();
    if (!token) {
      this.removeAllAuthData();
      try { window.location.replace('/login'); } catch {}
      return { allowed: false, status: 401, message: 'Token não encontrado. Autenticação necessária.' };
    }

    const payload = this.decodeJwtPayload(token);
    const role = payload?.role ?? payload?.roles ?? payload?.user_type ?? null;

    if (!role || (typeof role === 'string' && role.toLowerCase() !== 'admin')) {
      try { window.location.replace('/contents'); } catch {}
      return { allowed: false, status: 403, message: 'Acesso negado: apenas administradores podem acessar esta rota.' };
    }

    try {
      await this.validateToken();
      return { allowed: true };
    } catch (err: any) {
      console.warn('Token inválido ao validar com backend:', err);
      this.removeAllAuthData();
      try { window.location.replace('/login'); } catch {}
      return { allowed: false, status: 401, message: 'Token inválido ou expirado.' };
    }
  }
}

export default new AuthService();
