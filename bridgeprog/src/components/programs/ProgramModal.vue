<template>
  <div v-if="show" class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content">
      <div class="modal-header">
        <h2>{{ program ? 'Editar Programa' : 'Nuevo Programa' }}</h2>
        <button class="close-btn" @click="$emit('close')">x</button>
      </div>
      <div class="modal-body">
        <div class="form-group">
          <label for="title">Titulo</label>
          <input id="title" v-model="form.title" type="text" placeholder="Nombre del programa" />
        </div>
        <div class="form-group">
          <label for="description">Descripcion</label>
          <textarea id="description" v-model="form.description" placeholder="Descripcion opcional"></textarea>
        </div>
        <div class="form-group checkbox">
          <input id="isPublic" v-model="form.isPublic" type="checkbox" />
          <label for="isPublic">Hacer publico</label>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn-secondary" @click="$emit('close')">Cancelar</button>
        <button class="btn-primary" @click="save">{{ program ? 'Actualizar' : 'Crear' }}</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import type { Program } from '../../types/exercise';

const props = defineProps<{
  show: boolean;
  program?: Program | null;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'save', program: Partial<Program>): void;
}>();

const form = ref({
  title: '',
  description: '',
  isPublic: false
});

watch(() => props.program, (newProgram) => {
  if (newProgram) {
    form.value = {
      title: newProgram.title,
      description: newProgram.description || '',
      isPublic: newProgram.isPublic || false
    };
  } else {
    form.value = { title: '', description: '', isPublic: false };
  }
}, { immediate: true });

function save() {
  emit('save', {
    title: form.value.title,
    description: form.value.description,
    isPublic: form.value.isPublic
  });
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 8px;
  width: 400px;
  max-width: 90%;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #ddd;
}

.modal-header h2 {
  margin: 0;
  font-size: 18px;
}

.close-btn {
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 4px;
  background: transparent;
  cursor: pointer;
  font-size: 18px;
}

.modal-body {
  padding: 16px;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 4px;
  font-size: 12px;
  font-weight: 500;
}

.form-group input[type="text"],
.form-group textarea {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.form-group textarea {
  min-height: 80px;
  resize: vertical;
}

.form-group.checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
}

.form-group.checkbox label {
  margin: 0;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 16px;
  border-top: 1px solid #ddd;
}

.modal-footer button {
  padding: 8px 16px;
  border: 1px solid #ccc;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.btn-primary {
  background: #007bff;
  color: white;
  border-color: #007bff;
}

.btn-primary:hover {
  background: #0056b3;
}

.btn-secondary:hover {
  background: #f5f5f5;
}
</style>
