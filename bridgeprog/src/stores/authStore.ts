import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { 
  auth, 
  googleProvider, 
  onAuthStateChanged, 
  signInWithPopup, 
  signOut as firebaseSignOut,
  db, 
  isFirebaseConfigured 
} from '../services/firebase';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';

export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const isLoading = ref(true);
  const error = ref<string | null>(null);
  const isDemo = ref(false);

  const isAuthenticated = computed(() => user.value !== null);

  async function storeUserProfile(firebaseUser: User) {
    if (!isFirebaseConfigured()) return;
    
    try {
      const userRef = doc(db, 'users', firebaseUser.uid);
      const userSnap = await getDoc(userRef);
      
      if (!userSnap.exists()) {
        await setDoc(userRef, {
          displayName: firebaseUser.displayName,
          email: firebaseUser.email,
          createdAt: serverTimestamp()
        });
      }
    } catch (e) {
      console.error('Error storing user profile:', e);
    }
  }

  function initAuthStateListener() {
    onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        user.value = {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
          photoURL: firebaseUser.photoURL
        };
        storeUserProfile(user.value);
      } else {
        user.value = null;
      }
      isLoading.value = false;
    });
  }

  async function loginWithGoogle() {
    if (!isFirebaseConfigured()) {
      isDemo.value = true;
      user.value = {
        uid: 'demo-user',
        email: 'demo@example.com',
        displayName: 'Demo User',
        photoURL: null
      };
      return;
    }

    isLoading.value = true;
    error.value = null;
    
    try {
      const result = await signInWithPopup(auth, googleProvider);
      user.value = {
        uid: result.user.uid,
        email: result.user.email,
        displayName: result.user.displayName,
        photoURL: result.user.photoURL
      };
      await storeUserProfile(user.value);
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Login failed';
      throw e;
    } finally {
      isLoading.value = false;
    }
  }

  async function logout() {
    if (isDemo.value) {
      user.value = null;
      isDemo.value = false;
      return;
    }

    if (!isFirebaseConfigured()) return;

    try {
      await firebaseSignOut(auth);
      user.value = null;
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Logout failed';
      throw e;
    }
  }

  function setUser(userData: User | null) {
    user.value = userData;
  }

  function setLoading(loading: boolean) {
    isLoading.value = loading;
  }

  function setError(err: string | null) {
    error.value = err;
  }

  initAuthStateListener();

  return {
    user,
    isLoading,
    error,
    isAuthenticated,
    isDemo,
    loginWithGoogle,
    logout,
    setUser,
    setLoading,
    setError
  };
});
