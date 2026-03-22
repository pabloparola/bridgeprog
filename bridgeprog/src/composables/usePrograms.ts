import { ref } from 'vue';
import type { Program } from '../types/exercise';
import { useProgramsStore } from '../stores/programsStore';

export function usePrograms() {
  const programsStore = useProgramsStore();
  const programs = ref(programsStore.programs);
  const currentProgram = ref(programsStore.currentProgram);
  const isLoading = ref(false);

  async function loadPrograms() {
    isLoading.value = true;
    try {
      await programsStore.loadPrograms();
      programs.value = programsStore.programs;
    } finally {
      isLoading.value = false;
    }
  }

  async function saveProgram(program: Program) {
    isLoading.value = true;
    try {
      const result = await programsStore.saveProgram(program);
      return result;
    } finally {
      isLoading.value = false;
    }
  }

  async function deleteProgram(id: string) {
    isLoading.value = true;
    try {
      const result = await programsStore.deleteProgram(id);
      if (result.success) {
        programs.value = programs.value.filter(p => p.id !== id);
      }
      return result;
    } finally {
      isLoading.value = false;
    }
  }

  function selectProgram(program: Program | null) {
    currentProgram.value = program;
    programsStore.setCurrentProgram(program);
  }

  function createNewProgram(title: string, exerciseId?: string): Program {
    const now = Date.now();
    const newProgram: Program = {
      id: `program_${now}_${Math.random().toString(36).substr(2, 9)}`,
      userId: '',
      title,
      description: '',
      exerciseId,
      ast: { nodes: [], edges: [] },
      pseudocode: '',
      codeC: '',
      createdAt: now,
      updatedAt: now,
      isPublic: false
    };
    
    programsStore.addProgram(newProgram);
    selectProgram(newProgram);
    return newProgram;
  }

  function startAutoSave(getCurrentState: () => Partial<Program>, intervalMs = 30000) {
    programsStore.startAutoSave(getCurrentState, intervalMs);
  }

  function stopAutoSave() {
    programsStore.stopAutoSave();
  }

  return {
    programs,
    currentProgram,
    isLoading,
    loadPrograms,
    saveProgram,
    deleteProgram,
    selectProgram,
    createNewProgram,
    startAutoSave,
    stopAutoSave
  };
}
