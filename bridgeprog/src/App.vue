<template>
  <div class="app-container">
    <Toolbar
      @new="handleNew"
      @open="handleOpen"
      @save="handleSave"
      @undo="handleUndo"
      @redo="handleRedo"
      @sync="handleSync"
      @telemetry="showTelemetry = !showTelemetry"
      @settings="showSettings = !showSettings"
    />
    
    <div class="main-content">
      <aside class="sidebar" v-if="showSidebar">
        <ProgramList
          :programs="programsStore.programs"
          :selectedId="programsStore.currentProgram?.id"
          @select="handleSelectProgram"
          @create="showProgramModal = true"
          @delete="handleDeleteProgram"
        />
      </aside>
      
      <main class="frames-container">
        <div class="frame-header">
          <button
            v-for="frame in frames"
            :key="frame.id"
            :class="['frame-tab', { active: activeFrame === frame.id }]"
            @click="setActiveFrame(frame.id)"
          >
            {{ frame.label }}
          </button>
          <div class="sync-wrapper">
            <SyncIndicator
              :isSyncing="editorStore.isSyncing"
              :lastSyncTime="editorStore.lastSyncTime"
            />
          </div>
        </div>
        
        <div class="frame-content">
          <div v-show="activeFrame === 'iconico'" class="frame-panel">
            <FlowEditor />
          </div>
          <div v-show="activeFrame === 'intermedio'" class="frame-panel">
            <PseudocodeEditor v-model="editorStore.pseudocode" />
          </div>
          <div v-show="activeFrame === 'simbolico'" class="frame-panel">
            <CodeEditor v-model="editorStore.codeC" />
          </div>
        </div>
      </main>
      
      <aside class="telemetry-sidebar" v-if="showTelemetry">
        <TelemetryPanel />
      </aside>
    </div>
    
    <ProgramModal
      :show="showProgramModal"
      :program="programsStore.currentProgram"
      @close="showProgramModal = false"
      @save="handleSaveProgram"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useEditorStore } from './stores/editorStore';
import { useSync } from './composables/useSync';
import { useProgramsStore } from './stores/programsStore';
import Toolbar from './components/shared/Toolbar.vue';
import SyncIndicator from './components/shared/SyncIndicator.vue';
import FlowEditor from './components/FrameIconico/FlowEditor.vue';
import PseudocodeEditor from './components/FrameIntermedio/PseudocodeEditor.vue';
import CodeEditor from './components/FrameSimbolico/CodeEditor.vue';
import ProgramList from './components/programs/ProgramList.vue';
import ProgramModal from './components/programs/ProgramModal.vue';
import TelemetryPanel from './components/telemetry/TelemetryPanel.vue';
import type { Program } from './types/exercise';

const editorStore = useEditorStore();
const programsStore = useProgramsStore();

const { pushActiveFrameToAST, hydrateFrameFromAst } = useSync();

const activeFrame = ref<'iconico' | 'intermedio' | 'simbolico'>('iconico');
const showSidebar = ref(true);
const showTelemetry = ref(false);
const showSettings = ref(false);
const showProgramModal = ref(false);

const frames = [
  { id: 'iconico' as const, label: 'Diagrama Iconico' },
  { id: 'intermedio' as const, label: 'Pseudocodigo' },
  { id: 'simbolico' as const, label: 'Codigo C' }
];

function setActiveFrame(frame: 'iconico' | 'intermedio' | 'simbolico') {
  activeFrame.value = frame;
  editorStore.setActiveFrame(frame);
  hydrateFrameFromAst(frame);
}

function handleNew() {
  console.log('New program');
}

function handleOpen() {
  showSidebar.value = !showSidebar.value;
}

function handleSave() {
  showProgramModal.value = true;
}

function handleUndo() {
  console.log('Undo');
}

function handleRedo() {
  console.log('Redo');
}

function handleSync() {
  pushActiveFrameToAST();
}

function handleSelectProgram(program: Program) {
  programsStore.setCurrentProgram(program);
  if (program.ast) editorStore.setAST(program.ast);
  if (program.pseudocode) editorStore.setPseudocode(program.pseudocode);
  if (program.codeC) editorStore.setCodeC(program.codeC);
}

function handleSaveProgram(data: Partial<Program>) {
  console.log('Save program:', data);
  showProgramModal.value = false;
}

function handleDeleteProgram(id: string) {
  programsStore.deleteProgram(id);
}
</script>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

.main-content {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.sidebar {
  width: 280px;
  border-right: 1px solid #ddd;
  overflow: hidden;
}

.frames-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.frame-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: #f5f5f5;
  border-bottom: 1px solid #ddd;
}

.frame-tab {
  padding: 8px 16px;
  border: 1px solid #ccc;
  border-radius: 4px 4px 0 0;
  background: white;
  cursor: pointer;
  font-size: 13px;
  transition: background 0.2s;
}

.frame-tab:hover {
  background: #f0f0f0;
}

.frame-tab.active {
  background: #007bff;
  color: white;
  border-color: #007bff;
}

.sync-wrapper {
  margin-left: auto;
}

.frame-content {
  flex: 1;
  overflow: hidden;
}

.frame-panel {
  width: 100%;
  height: 100%;
}

.telemetry-sidebar {
  width: 300px;
  overflow: hidden;
}
</style>
