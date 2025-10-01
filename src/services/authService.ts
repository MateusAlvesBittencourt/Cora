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
      console.error('❌ Auth API call failed:', error);
      throw error;
    }
  }

  // POST /auth/login - Público (sem token)
  async login(credentials: LoginDto): Promise<AccessTokenDto> {
    return this.fetchData<AccessTokenDto>('/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });
  }

  // GET /auth/token - Autenticado (com token)
  async validateToken(): Promise<AuthenticatedUserDto> {
    const token = this.getStoredToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    return this.fetchData<AuthenticatedUserDto>('/auth/token', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });
  }

  // GET /auth/testAuth - Autenticado (com token) - retorna apenas userId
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

  // Métodos auxiliares para gerenciar token no localStorage
  storeToken(token: string): void {
    localStorage.setItem('accessToken', token);
  }

  getStoredToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  removeToken(): void {
    localStorage.removeItem('accessToken');
  }

  // Métodos auxiliares para gerenciar userType no localStorage
  storeUserType(userType: string): void {
    localStorage.setItem('userType', userType);
  }

  getStoredUserType(): string | null {
    return localStorage.getItem('userType');
  }

  removeUserType(): void {
    localStorage.removeItem('userType');
  }

  // Método para armazenar dados completos do login
  storeAuthData(token: string, userType: string): void {
    this.storeToken(token);
    this.storeUserType(userType);
  }

  // Método para obter dados completos armazenados
  getStoredAuthData(): { token: string | null; userType: string | null } {
    return {
      token: this.getStoredToken(),
      userType: this.getStoredUserType(),
    };
  }

  // Método para remover todos os dados de auth
  removeAllAuthData(): void {
    this.removeToken();
    this.removeUserType();
  }

  // Método para fazer login completo (login + armazenar token e userType)
  async loginAndStore(credentials: LoginDto): Promise<AccessTokenDto> {
    const response = await this.login(credentials);
    this.storeAuthData(response.accessToken, response.userType);
    return response;
  }

  // Método para logout completo (remover todos os dados de auth)
  logout(): void {
    this.removeAllAuthData();
    // Aqui você pode adicionar lógica adicional como redirect, etc.
  }

  // Verificar se usuário está autenticado
  isAuthenticated(): boolean {
    const { token } = this.getStoredAuthData();
    return !!token;
  }

  // Métodos de conveniência para verificar tipo de usuário
  getCurrentUserType(): string | null {
    return this.getStoredUserType();
  }

  isUserType(expectedType: string): boolean {
    const userType = this.getStoredUserType();
    return userType === expectedType;
  }

  // Métodos específicos para tipos comuns (baseado no seu backend)
  isParent(): boolean {
    return this.isUserType('parent');
  }

  isSpecialist(): boolean {
    return this.isUserType('specialist');
  }

  isAdmin(): boolean {
    return this.isUserType('admin');
  }

  // Método para verificar se tem permissão (para futuras extensões)
  hasPermission(requiredType: string | string[]): boolean {
    const currentType = this.getCurrentUserType();
    if (!currentType) return false;

    if (Array.isArray(requiredType)) {
      return requiredType.includes(currentType);
    }
    
    return currentType === requiredType;
  }
}

export default new AuthService();
