import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authAPI } from '@/services/api';
import { clearFollowUpSessionFlags } from '@/utils/followUpSession';
import { clearMoodCheckInDismiss } from '@/utils/moodCheckInSession';

export type UserRole = 'ELEV' | 'CONSILIER' | 'ADMIN';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  name: string;
  gender?: 'BAIAT' | 'FATA';
  age?: number;
  class?: string;
  schoolId?: string;
  school?: {
    id: string;
    name: string;
    city?: string;
    county?: string;
  };
  function?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (userData: {
    email: string;
    password: string;
    name: string;
    role: UserRole;
    gender?: 'BAIAT' | 'FATA';
    age?: number;
    class?: string;
    schoolId?: string;
    schoolName?: string;
    schoolCity?: string;
    function?: string;
    accessCode?: string;
  }) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('youmatter_token');
      if (token) {
        try {
          const userData = await authAPI.getMe();

          setUser({
            id: userData.id,
            email: userData.email,
            role: userData.role,
            name: userData.name,
            gender: userData.gender,
            age: userData.age,
            class: userData.class,
            schoolId: userData.schoolId,
            school: userData.school,
            function: userData.function,
          });
        } catch (error) {
          console.error('Failed to load user:', error);

          localStorage.removeItem('youmatter_token');
          localStorage.removeItem('youmatter_user');
        }
      }
      setIsLoading(false);
    };

    loadUser();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);

    try {
      const response = await authAPI.login(email, password);

      const userData: User = {
        id: response.user.id,
        email: response.user.email,
        role: response.user.role,
        name: response.user.name,
        gender: response.user.gender,
        age: response.user.age,
        class: response.user.class,
        schoolId: response.user.schoolId,
        school: response.user.school,
        function: response.user.function,
      };

      setUser(userData);
      localStorage.setItem('youmatter_user', JSON.stringify(userData));
      clearMoodCheckInDismiss(userData.id);
      setIsLoading(false);
      return true;
    } catch (error: any) {
      console.error('Login error:', error);
      setIsLoading(false);
      return false;
    }
  };

  const register = async (userData: {
    email: string;
    password: string;
    name: string;
    role: UserRole;
    gender?: 'BAIAT' | 'FATA';
    age?: number;
    class?: string;
    schoolId?: string;
    function?: string;
    accessCode?: string;
  }): Promise<void> => {
    setIsLoading(true);

    try {
      const response = await authAPI.register(userData);

      if (!response.token) {
        setIsLoading(false);
        return;
      }

      const newUser: User = {
        id: response.user.id,
        email: response.user.email,
        role: response.user.role,
        name: response.user.name,
        gender: response.user.gender,
        age: response.user.age,
        class: response.user.class,
        schoolId: response.user.schoolId,
        school: response.user.school,
        function: response.user.function,
      };

      setUser(newUser);
      localStorage.setItem('youmatter_user', JSON.stringify(newUser));
      setIsLoading(false);
    } catch (error: any) {
      console.error('Register error:', error);
      setIsLoading(false);
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    clearFollowUpSessionFlags();
    localStorage.removeItem('youmatter_token');
    localStorage.removeItem('youmatter_user');
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      login,
      register,
      logout,
      isLoading
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
