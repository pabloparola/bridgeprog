import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { Program } from '../types/exercise';
import { 
  db, 
  isFirebaseConfigured 
} from '../services/firebase';
import { 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  deleteDoc, 
  query, 
  orderBy,
  serverTimestamp 
} from 'firebase/firestore';
import { useAuthStore } from './authStore';

export const useProgramsStore = defineStore('programs', () => {
  const programs = ref<Program[]>([]);
  const currentProgram = ref<Program | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);
  const autoSaveEnabled = ref(true);
  let autoSaveInterval: ReturnType<typeof setInterval> | null = null;

  async function loadPrograms() {
    const authStore = useAuthStore();
    
    if (!authStore.isAuthenticated || authStore.isDemo) {
      programs.value = [];
      return;
    }

    if (!isFirebaseConfigured()) return;

    isLoading.value = true;
    error.value = null;
    
    try {
      const programsRef = collection(db, 'users', authStore.user!.uid, 'programs');
      const q = query(programsRef, orderBy('updatedAt', 'desc'));
      const snapshot = await getDocs(q);
      
      programs.value = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toMillis() || Date.now(),
        updatedAt: doc.data().updatedAt?.toMillis() || Date.now()
      })) as Program[];
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load programs';
      console.error('Error loading programs:', e);
    } finally {
      isLoading.value = false;
    }
  }

  async function saveProgram(program: Program) {
    const authStore = useAuthStore();
    
    if (!authStore.isAuthenticated || authStore.isDemo) {
      console.log('Demo mode: program saved locally');
      return { success: true, id: program.id };
    }

    if (!isFirebaseConfigured()) {
      console.log('Firebase not configured: program not saved');
      return { success: false, id: program.id };
    }

    isLoading.value = true;
    error.value = null;
    
    try {
      const programRef = doc(db, 'users', authStore.user!.uid, 'programs', program.id);
      await setDoc(programRef, {
        title: program.title,
        description: program.description || '',
        exerciseId: program.exerciseId || null,
        createdAt: program.createdAt ? new Date(program.createdAt) : new Date(),
        updatedAt: serverTimestamp(),
        state: {
          ast: program.ast || { nodes: [], edges: [] },
          pseudocode: program.pseudocode || '',
          codeC: program.codeC || ''
        },
        metadata: {
          lastActiveFrame: 'iconic',
          executionCount: 0
        }
      }, { merge: true });
      
      const existingIndex = programs.value.findIndex(p => p.id === program.id);
      if (existingIndex !== -1) {
        programs.value[existingIndex] = { ...program, updatedAt: Date.now() };
      } else {
        programs.value.unshift({ ...program, updatedAt: Date.now() });
      }
      
      return { success: true, id: program.id };
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to save program';
      console.error('Error saving program:', e);
      return { success: false, id: program.id, error: error.value };
    } finally {
      isLoading.value = false;
    }
  }

  async function deleteProgram(id: string) {
    const authStore = useAuthStore();
    
    if (!authStore.isAuthenticated || authStore.isDemo) {
      programs.value = programs.value.filter(p => p.id !== id);
      return { success: true };
    }

    if (!isFirebaseConfigured()) {
      return { success: false, error: 'Firebase not configured' };
    }

    isLoading.value = true;
    error.value = null;
    
    try {
      const programRef = doc(db, 'users', authStore.user!.uid, 'programs', id);
      await deleteDoc(programRef);
      programs.value = programs.value.filter(p => p.id !== id);
      
      if (currentProgram.value?.id === id) {
        currentProgram.value = null;
      }
      
      return { success: true };
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to delete program';
      console.error('Error deleting program:', e);
      return { success: false, error: error.value };
    } finally {
      isLoading.value = false;
    }
  }

  function setPrograms(list: Program[]) {
    programs.value = list;
  }

  function setCurrentProgram(program: Program | null) {
    currentProgram.value = program;
  }

  function addProgram(program: Program) {
    programs.value.push(program);
  }

  function updateProgram(id: string, updates: Partial<Program>) {
    const index = programs.value.findIndex(p => p.id === id);
    if (index !== -1) {
      programs.value[index] = { ...programs.value[index], ...updates };
    }
  }

  function startAutoSave(getCurrentState: () => Partial<Program>, intervalMs = 30000) {
    stopAutoSave();
    
    autoSaveInterval = setInterval(async () => {
      if (!autoSaveEnabled.value || !currentProgram.value) return;
      
      const state = getCurrentState();
      const updatedProgram = { ...currentProgram.value, ...state, updatedAt: Date.now() };
      
      await saveProgram(updatedProgram);
    }, intervalMs);
  }

  function stopAutoSave() {
    if (autoSaveInterval) {
      clearInterval(autoSaveInterval);
      autoSaveInterval = null;
    }
  }

  return {
    programs,
    currentProgram,
    isLoading,
    error,
    autoSaveEnabled,
    loadPrograms,
    saveProgram,
    deleteProgram,
    setPrograms,
    setCurrentProgram,
    addProgram,
    updateProgram,
    startAutoSave,
    stopAutoSave
  };
});
