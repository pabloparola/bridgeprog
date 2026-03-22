<script setup lang="ts">
import { Handle, Position } from '@vue-flow/core';

defineProps<{
  data: { label: string };
  selected?: boolean;
}>();
</script>

<template>
  <!-- Caja = bounding del rombo 104×104 rotado 45° (~148px); handles en vértices superior e izquierdo/derecho -->
  <div class="bp-node bp-node--decision" :class="{ 'bp-node--selected': selected }">
    <Handle id="target" class="bp-handle bp-handle--in" type="target" :position="Position.Top" connectable />
    <Handle
      id="source-si"
      class="bp-handle bp-handle--si"
      type="source"
      :position="Position.Left"
      connectable
      :style="{ top: '50%' }"
    />
    <Handle
      id="source-no"
      class="bp-handle bp-handle--no"
      type="source"
      :position="Position.Right"
      connectable
      :style="{ top: '50%' }"
    />
    <div class="bp-node__diamond">
      <div class="bp-node__body">{{ data.label }}</div>
    </div>
    <span class="bp-branch bp-branch--si" aria-hidden="true" title="Rama verdadera (if)">
      <span class="bp-branch__main">Sí</span>
      <span class="bp-branch__sub">if</span>
    </span>
    <span class="bp-branch bp-branch--no" aria-hidden="true" title="Rama falsa (else)">
      <span class="bp-branch__main">No</span>
      <span class="bp-branch__sub">else</span>
    </span>
  </div>
</template>

<style scoped>
.bp-node {
  position: relative;
}

.bp-node--decision {
  width: 148px;
  height: 148px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: visible;
}

.bp-node--decision .bp-node__diamond {
  width: 104px;
  height: 104px;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: rotate(45deg);
  background: #fef3c7;
  border: 2px solid #d97706;
  box-shadow: 0 2px 6px rgba(217, 119, 6, 0.25);
}

.bp-node__body {
  transform: rotate(-45deg);
  max-width: 72px;
  font-size: 11px;
  line-height: 1.25;
  font-weight: 600;
  color: #92400e;
  text-align: center;
}

.bp-branch {
  position: absolute;
  top: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.12);
  pointer-events: none;
  line-height: 1.05;
}

.bp-branch__main {
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.bp-branch__sub {
  font-size: 7px;
  font-weight: 700;
  text-transform: lowercase;
  letter-spacing: 0.02em;
  opacity: 0.88;
}

.bp-branch--si {
  left: 0;
  transform: translate(calc(-100% - 12px), -50%);
  border: 2px solid #16a34a;
  color: #14532d;
}

.bp-branch--si .bp-branch__sub {
  color: #166534;
}

.bp-branch--no {
  right: 0;
  transform: translate(calc(100% + 12px), -50%);
  border: 2px solid #dc2626;
  color: #7f1d1d;
}

.bp-branch--no .bp-branch__sub {
  color: #991b1b;
}

.bp-node--selected .bp-node__diamond {
  outline: 2px solid #fbbf24;
  outline-offset: 4px;
}

.bp-handle {
  z-index: 2;
  width: 10px;
  height: 10px;
  background: #d97706;
  border: 2px solid #fff;
}

.bp-handle--si {
  background: #16a34a;
}

.bp-handle--no {
  background: #ea580c;
}
</style>
