import type { User } from '../types';

const AUTH_KEY = 'workout_tracker_auth';

export interface AuthState {
  user: User | null;
  token: string | null;
}

export const authService = {
  // Сохранение данных пользователя
  login: (user: User) => {
    const authState: AuthState = {
      user,
      token: `token_${user.id}_${Date.now()}`,
    };
    localStorage.setItem(AUTH_KEY, JSON.stringify(authState));
  },

  // Получение текущего пользователя
  getCurrentUser: (): User | null => {
    const authState = localStorage.getItem(AUTH_KEY);
    if (!authState) return null;
    try {
      const parsed = JSON.parse(authState);
      return parsed.user;
    } catch {
      return null;
    }
  },

  // Получение токена
  getToken: (): string | null => {
    const authState = localStorage.getItem(AUTH_KEY);
    if (!authState) return null;
    try {
      const parsed = JSON.parse(authState);
      return parsed.token;
    } catch {
      return null;
    }
  },

  // Выход
  logout: () => {
    localStorage.removeItem(AUTH_KEY);
  },

  // Проверка авторизации
  isAuthenticated: (): boolean => {
    return !!authService.getCurrentUser();
  },
}
