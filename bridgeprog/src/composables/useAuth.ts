import { ref } from 'vue';
import { useAuthStore, type User } from '../stores/authStore';

export function useAuth() {
  const isLoading = ref(false);
  const error = ref<string | null>(null);
  const authStore = useAuthStore();

  async function loginWithGoogle() {
    isLoading.value = true;
    error.value = null;
    
    try {
      await authStore.loginWithGoogle();
      return { user: authStore.user, error: null };
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Login failed';
      return { user: null, error: error.value };
    } finally {
      isLoading.value = false;
    }
  }

  async function login(email: string, _password: string) {
    isLoading.value = true;
    error.value = null;
    
    try {
      console.log('Email login not implemented - use Google Sign-In:', email);
      return { user: null as User | null, error: 'Please use Google Sign-In' };
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Login failed';
      return { user: null, error: error.value };
    } finally {
      isLoading.value = false;
    }
  }

  async function register(email: string, _password: string, displayName: string) {
    isLoading.value = true;
    error.value = null;
    
    try {
      console.log('Email registration not implemented:', email, displayName);
      return { user: null as User | null, error: 'Please use Google Sign-In' };
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Registration failed';
      return { user: null, error: error.value };
    } finally {
      isLoading.value = false;
    }
  }

  async function logout() {
    isLoading.value = true;
    error.value = null;
    
    try {
      await authStore.logout();
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Logout failed';
    } finally {
      isLoading.value = false;
    }
  }

  function isAuthenticated() {
    return authStore.isAuthenticated;
  }

  function getCurrentUser() {
    return authStore.user;
  }

  return {
    isLoading,
    error,
    loginWithGoogle,
    login,
    register,
    logout,
    isAuthenticated,
    getCurrentUser
  };
}
