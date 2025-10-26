// Simple authentication service for clinic management system

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'doctor' | 'receptionist' | 'staff';
  avatar?: string;
  permissions: string[];
  lastLogin?: string;
}

interface LoginCredentials {
  email: string;
  password: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  token?: string;
}

class AuthService {
  private readonly AUTH_KEY = 'clinic_auth_state';
  private readonly SESSION_KEY = 'clinic_session';
  private authState: AuthState;
  private listeners: Set<(user: User | null) => void> = new Set();

  constructor() {
    this.authState = this.loadAuthState();
    this.initializeSessionCheck();
  }

  // Load authentication state from localStorage
  private loadAuthState(): AuthState {
    try {
      const stored = localStorage.getItem(this.AUTH_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Validate the stored data
        if (this.isValidAuthState(parsed)) {
          return parsed;
        }
      }
    } catch (error) {
      console.warn('Error loading auth state:', error);
    }

    return {
      user: null,
      isAuthenticated: false
    };
  }

  // Validate auth state structure
  private isValidAuthState(state: any): boolean {
    return (
      state &&
      typeof state === 'object' &&
      typeof state.isAuthenticated === 'boolean' &&
      (state.user === null || this.isValidUser(state.user))
    );
  }

  // Validate user object structure
  private isValidUser(user: any): boolean {
    return (
      user &&
      typeof user === 'object' &&
      typeof user.id === 'string' &&
      typeof user.name === 'string' &&
      typeof user.email === 'string' &&
      typeof user.role === 'string' &&
      Array.isArray(user.permissions)
    );
  }

  // Save authentication state to localStorage
  private saveAuthState(): void {
    try {
      localStorage.setItem(this.AUTH_KEY, JSON.stringify(this.authState));
      this.notifyListeners();
    } catch (error) {
      console.error('Error saving auth state:', error);
    }
  }

  // Initialize session checking
  private initializeSessionCheck(): void {
    try {
      // Check session validity on page load
      this.validateSession();

      // Listen for storage changes (cross-tab sync)
      window.addEventListener('storage', (event) => {
        if (event.key === this.AUTH_KEY && event.newValue) {
          try {
            const newState = JSON.parse(event.newValue);
            if (this.isValidAuthState(newState)) {
              this.authState = newState;
              this.notifyListeners();
            }
          } catch (error) {
            console.warn('Error handling auth state change:', error);
          }
        }
      });

      // Check session periodically
      setInterval(() => {
        this.validateSession();
      }, 5 * 60 * 1000); // Check every 5 minutes
    } catch (error) {
      console.warn('Error initializing session check:', error);
    }
  }

  // Validate current session
  private validateSession(): void {
    try {
      if (this.authState.isAuthenticated && this.authState.user) {
        const sessionData = localStorage.getItem(this.SESSION_KEY);
        if (sessionData) {
          const session = JSON.parse(sessionData);
          const now = Date.now();
          const sessionAge = now - session.timestamp;
          const maxAge = 24 * 60 * 60 * 1000; // 24 hours

          if (sessionAge > maxAge) {
            // Session expired
            this.logout();
          }
        } else {
          // No session data, logout
          this.logout();
        }
      }
    } catch (error) {
      console.warn('Error validating session:', error);
    }
  }

  // Subscribe to auth state changes
  subscribe(listener: (user: User | null) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  // Notify all listeners of auth state changes
  private notifyListeners(): void {
    this.listeners.forEach(listener => {
      try {
        listener(this.authState.user);
      } catch (error) {
        console.warn('Error in auth listener:', error);
      }
    });
  }

  // Get current user
  getCurrentUser(): User | null {
    return this.authState.user;
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return this.authState.isAuthenticated && this.authState.user !== null;
  }

  // Check if user has specific permission
  hasPermission(permission: string): boolean {
    if (!this.authState.user) return false;
    return this.authState.user.permissions.includes(permission) || this.authState.user.role === 'admin';
  }

  // Check if user has specific role
  hasRole(role: string): boolean {
    if (!this.authState.user) return false;
    return this.authState.user.role === role;
  }

  // Login with credentials
  async login(credentials: LoginCredentials): Promise<{ success: boolean; error?: string }> {
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Demo users for development
      const demoUsers: User[] = [
        {
          id: 'admin-1',
          name: 'Dr. Admin',
          email: 'admin@clinic.com',
          role: 'admin',
          permissions: ['*'], // All permissions
          avatar: '',
          lastLogin: new Date().toISOString()
        },
        {
          id: 'doctor-1',
          name: 'Dr. Smith',
          email: 'doctor@clinic.com',
          role: 'doctor',
          permissions: ['view_patients', 'edit_prescriptions', 'view_appointments'],
          avatar: '',
          lastLogin: new Date().toISOString()
        },
        {
          id: 'receptionist-1',
          name: 'Jane Receptionist',
          email: 'receptionist@clinic.com',
          role: 'receptionist',
          permissions: ['view_appointments', 'edit_appointments', 'view_patients'],
          avatar: '',
          lastLogin: new Date().toISOString()
        }
      ];

      // Find user by email
      const user = demoUsers.find(u => u.email === credentials.email);
      
      if (!user) {
        return { success: false, error: 'Invalid email or password' };
      }

      // For demo purposes, accept any password
      // In production, this would verify against a secure backend
      if (credentials.password.length < 3) {
        return { success: false, error: 'Invalid email or password' };
      }

      // Update auth state
      this.authState = {
        user: { ...user, lastLogin: new Date().toISOString() },
        isAuthenticated: true,
        token: `demo_token_${user.id}_${Date.now()}`
      };

      // Save session
      localStorage.setItem(this.SESSION_KEY, JSON.stringify({
        timestamp: Date.now(),
        userId: user.id
      }));

      this.saveAuthState();

      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'Login failed. Please try again.' };
    }
  }

  // Logout user
  logout(): void {
    try {
      this.authState = {
        user: null,
        isAuthenticated: false
      };

      // Clear session
      localStorage.removeItem(this.SESSION_KEY);
      
      this.saveAuthState();
    } catch (error) {
      console.error('Logout error:', error);
    }
  }

  // Update user profile
  async updateProfile(updates: Partial<User>): Promise<{ success: boolean; error?: string }> {
    try {
      if (!this.authState.user) {
        return { success: false, error: 'Not authenticated' };
      }

      // Validate updates
      const allowedFields = ['name', 'email', 'avatar'];
      const validUpdates = Object.keys(updates).every(key => allowedFields.includes(key));
      
      if (!validUpdates) {
        return { success: false, error: 'Invalid update fields' };
      }

      // Update user
      this.authState.user = {
        ...this.authState.user,
        ...updates
      };

      this.saveAuthState();

      return { success: true };
    } catch (error) {
      console.error('Profile update error:', error);
      return { success: false, error: 'Failed to update profile' };
    }
  }

  // Change password
  async changePassword(currentPassword: string, newPassword: string): Promise<{ success: boolean; error?: string }> {
    try {
      if (!this.authState.user) {
        return { success: false, error: 'Not authenticated' };
      }

      // Validate password strength
      if (newPassword.length < 6) {
        return { success: false, error: 'Password must be at least 6 characters long' };
      }

      // In a real app, this would verify the current password and update it securely
      // For demo purposes, we'll just simulate success
      await new Promise(resolve => setTimeout(resolve, 500));

      return { success: true };
    } catch (error) {
      console.error('Password change error:', error);
      return { success: false, error: 'Failed to change password' };
    }
  }

  // Get user permissions
  getPermissions(): string[] {
    return this.authState.user?.permissions || [];
  }

  // Get user role
  getRole(): string | null {
    return this.authState.user?.role || null;
  }

  // Check if session is valid
  isSessionValid(): boolean {
    try {
      if (!this.authState.isAuthenticated) return false;
      
      const sessionData = localStorage.getItem(this.SESSION_KEY);
      if (!sessionData) return false;
      
      const session = JSON.parse(sessionData);
      const now = Date.now();
      const sessionAge = now - session.timestamp;
      const maxAge = 24 * 60 * 60 * 1000; // 24 hours
      
      return sessionAge <= maxAge;
    } catch (error) {
      console.warn('Error checking session validity:', error);
      return false;
    }
  }

  // Refresh session
  refreshSession(): void {
    try {
      if (this.authState.isAuthenticated && this.authState.user) {
        localStorage.setItem(this.SESSION_KEY, JSON.stringify({
          timestamp: Date.now(),
          userId: this.authState.user.id
        }));
      }
    } catch (error) {
      console.warn('Error refreshing session:', error);
    }
  }

  // Clear all auth data
  clearAuthData(): void {
    try {
      localStorage.removeItem(this.AUTH_KEY);
      localStorage.removeItem(this.SESSION_KEY);
      this.authState = {
        user: null,
        isAuthenticated: false
      };
      this.notifyListeners();
    } catch (error) {
      console.error('Error clearing auth data:', error);
    }
  }
}

// Create and export singleton instance
export const authService = new AuthService();

// Export types
export type { User, LoginCredentials, AuthState };