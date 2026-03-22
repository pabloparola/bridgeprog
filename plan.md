# Plan de Desarrollo: BridgeProg MVP

## Resumen del Proyecto

**BridgeProg** es un software pedagógico de **andamiaje digital** y **telemetría pedagógica** para investigación académica. Permite a estudiantes aprender programación en C mediante tres frames sincronizados que representan el mismo algoritmo desde diferentes perspectivas cognitivas.

### Objetivos de Investigación
- Medición de variables de rendimiento académico (errores sintácticos, semánticos, tasa de éxito)
- Análisis del proceso cognitivo (tiempo por frame, sentido de edición, frecuencia de sincronización)
- Recolección de datos de interacción para triangulación metodológica

---

## Stack Tecnológico

| Componente | Tecnología | Justificación |
|-----------|------------|---------------|
| Frontend | Vue.js 3 + TypeScript + Vite | Estado reactivo ideal para 3 frames sincronizados |
| Editor C | CodeMirror 6 | Ligero, extensible, buen highlighting |
| Backend/Datos | Firebase (Firestore + Auth) | Tiempo real, escalable, fácil de configurar |
| Diagramas | Vue Flow | Biblioteca native para Vue.js con drag-drop |
| Compilador C | API externa (Judge0/Piston) | Evita problemas de sandbox en navegador |
| Casos de prueba | JSON predefinido | Flexibilidad para docentes |

---

## Arquitectura: Tres Frames Sincronizados

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   FRAME      │     │    FRAME     │     │    FRAME     │
│   Icónico    │ ←→  │  Intermedio  │ ←→  │  Simbólico   │
│ (Diagrama)   │     │ (Pseudocód.) │     │  (Código C)  │
└──────────────┘     └──────────────┘     └──────────────┘
        ↑                   ↑                   ↑
        └───────────────────┼───────────────────┘
                            │
                      ┌─────┴─────┐
                      │    AST    │
                      │   (Base)  │
                      └───────────┘
```

### Frame Icónico (Diagrama de Flujo)
- Representación visual con figuras normalizadas
- Figuras: óvalos (inicio/fin), rombos (decisiones), rectángulos (procesos)
- Drag-drop de nodos con Vue Flow
- Conexiones visuales entre bloques

### Frame Intermedio (Pseudocódigo BIG BANG)
- Palabras reservadas en español: `INICIO, FIN, SI, SINO, MIENTRAS, PARA, LEER, ESCRIBIR`
- Editor con highlighting de sintaxis
- Conversión automática desde/hacia AST

### Frame Simbólico (Código C)
- Editor CodeMirror 6 con sintaxis C
- Syntax highlighting
- Integración con compilador API
- Reporte de errores en tiempo real

---

## Estructura AST (Árbol de Sintaxis Abstracta)

```typescript
interface ASTNode {
  id: string;
  type: 'start' | 'end' | 'input' | 'output' | 'process' | 'decision' | 'loop';
  label: string;
  code?: string;           // Código C generado
  position: { x: number; y: number };
  connections: string[];    // IDs de nodos conectados
}

interface AST {
  nodes: ASTNode[];
  edges: { from: string; to: string }[];
}
```

### Conversiones
- Diagrama → AST: Extracción de nodos y conexiones
- AST → Pseudocódigo: Generación de código BIG BANG
- AST → Código C: Generación de sintaxis C estándar
- Conversión inversa: Parseo de código para actualizar AST

---

---

## Módulo de Persistencia de Programas

El usuario puede grabar y recuperar sus programas en los tres frames. Firebase Firestore almacena el estado completo.

### Funcionalidades de Persistencia

| Funcionalidad | Descripción |
|--------------|-------------|
| Guardar programa | Guardar estado actual (AST, pseudocódigo, código C) |
| Listar programas | Ver todos los programas guardados del usuario |
| Abrir programa | Cargar un programa previamente guardado |
| Eliminar programa | Borrar programas guardados |
| Auto-guardado | Guardado automático cada 30 segundos |
| Versionado | Historial de cambios del programa |

### Schema Firestore: Programas

```typescript
interface SavedProgram {
  id: string;                    // ID del documento
  userId: string;                // ID del usuario (auth.uid)
  title: string;                // Nombre del programa
  description?: string;         // Descripción opcional
  exerciseId?: string;          // ID del ejercicio asociado (si aplica)
  createdAt: Timestamp;         // Fecha de creación
  updatedAt: Timestamp;         // Última modificación
  // Estado de los frames
  state: {
    ast: {
      nodes: ASTNode[];         // Nodos del diagrama
      edges: Edge[];            // Conexiones
    };
    pseudocode: string;         // Texto del pseudocódigo
    codeC: string;              // Código C
  };
  // Metadatos
  metadata: {
    frameOrder: ('iconico' | 'intermedio' | 'simbolico')[];
    lastActiveFrame: 'iconico' | 'intermedio' | 'simbolico';
    executionCount: number;     // Veces que se ejecutó
    lastExecutionAt?: Timestamp;
  };
}
```

### Colecciones Firestore

```
users/{userId}
  └── programs/{programId}       # Programas del usuario
      └── versions/{versionId}  # Historial de versiones (opcional)
```

### API de Persistencia

```typescript
// Guardar programa
async function saveProgram(userId: string, program: SavedProgram): Promise<string>;

// Obtener todos los programas del usuario
async function getUserPrograms(userId: string): Promise<SavedProgram[]>;

// Obtener un programa específico
async function getProgram(userId: string, programId: string): Promise<SavedProgram>;

// Actualizar programa
async function updateProgram(userId: string, programId: string, updates: Partial<SavedProgram>): Promise<void>;

// Eliminar programa
async function deleteProgram(userId: string, programId: string): Promise<void>;
```

### Interfaz de Usuario

```
┌─────────────────────────────────────────────────────────┐
│  BridgeProg                              [Usuario ▼]   │
├─────────────────────────────────────────────────────────┤
│  [📁 Nuevo] [💾 Guardar] [📂 Abrir] [⚙️]               │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │           Frame Icónico (Diagrama)              │   │
│  │  [Drag-drop de nodos con Vue Flow]              │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Frame Intermedio (Pseudocódigo)         │   │
│  │  INICIO                                         │   │
│  │    LEER a                                       │   │
│  │    LEER b                                       │   │
│  │    ESCRIBIR a + b                               │   │
│  │  FIN                                           │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │           Frame Simbólico (Código C)             │   │
│  │  #include <stdio.h>                            │   │
│  │  int main() {                                   │   │
│  │    int a, b;                                    │   │
│  │    scanf("%d", &a);                            │   │
│  │    scanf("%d", &b);                            │   │
│  │    printf("%d", a + b);                        │   │
│  │    return 0;                                    │   │
│  │  }                                              │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Modal "Abrir Programa"

```
┌────────────────────────────────────────┐
│  Abrir Programa                   [X]  │
├────────────────────────────────────────┤
│  🔍 Buscar...                         │
├────────────────────────────────────────┤
│  📄 Suma de dos números               │
│     Ejercicio 1 • Guardado hace 2h    │
├────────────────────────────────────────┤
│  📄 Calculadora básica                │
│     Personal • Guardado hace 1d       │
├────────────────────────────────────────┤
│  📄 Factorial                         │
│     Ejercicio 3 • Guardado hace 3d    │
└────────────────────────────────────────┘
```

---

## Módulo de Telemetría

### Variables Cuantitativas (Rendimiento Académico)

| Variable | Descripción | Método de Captura |
|----------|-------------|-------------------|
| `syntaxErrors` | Conteo de errores de estructura (puntos y coma, llaves) | Análisis del output del compilador |
| `semanticErrors` | Errores lógicos (compila pero no resuelve) | Comparación output vs casos de prueba |
| `testPassRate` | Porcentaje de casos de prueba exitosos | (casos_exitosos / total_casos) × 100 |

### Variables de Proceso Cognitivo

| Variable | Descripción | Método de Captura |
|----------|-------------|-------------------|
| `frameTime` | Tiempo en cada frame (segundos) | tracking con timestamps |
| `editingOrigin` | Frame donde inicia el algoritmo | Primer edit del usuario |
| `syncFrequency` | Veces que usa sincronización | Contador de sincronizaciones |

### Variables de Interacción (Logs de Eventos)

| Variable | Descripción | Método de Captura |
|----------|-------------|-------------------|
| `clickMap` | Mapa de clics por bloque | Registro de eventos |
| `aiQuestions` | Preguntas al tutor IA | Captura de queries |

### Schema Firestore

```typescript
interface TelemetryLog {
  sessionId: string;
  userId: string;
  timestamp: Timestamp;
  // A. Rendimiento
  syntaxErrors: number;
  semanticErrors: number;
  testPassRate: number;
  // B. Proceso Cognitivo
  frameTime: {
    iconico: number;
    intermedio: number;
    simbolico: number;
  };
  editingOrigin: 'iconico' | 'intermedio' | 'simbolico' | null;
  syncFrequency: number;
  // C. Interacción
  clickMap: Record<string, number>;
  aiQuestions: string[];
}
```

### Colecciones Firestore
- `users/{userId}` - Perfiles de usuarios
- `users/{userId}/programs/{programId}` - Programas guardados del usuario
- `sessions/{sessionId}` - Sesiones de trabajo
- `telemetry/{sessionId}/logs` - Logs de telemetría
- `exercises/{exerciseId}` - Ejercicios con casos de prueba

---

## Funcionalidades MVP

### Core (Crítico)
- [x] Setup proyecto Vue 3 + Vite + TypeScript
- [x] Configuración Firebase (Firestore + Auth)
- [x] Estructura de carpetas y tipos base
- [x] AST central con estado reactivo
- [x] Frame Icónico con Vue Flow
- [x] Frame Simbólico con CodeMirror 6
- [x] Frame Intermedio con pseudocódigo BIG BANG
- [x] Sincronización bidireccional entre frames

### Telemetría (Alta prioridad)
- [ ] Tracking de tiempo por frame
- [ ] Detección de origen de edición
- [ ] Conteo de sincronizaciones
- [ ] Registro de errores sintácticos/semánticos
- [ ] Cálculo de tasa de éxito

### Compilación (Media)
- [ ] Integración con API Judge0/Piston
- [ ] Ejecución de código C
- [ ] Validación con casos de prueba JSON
- [ ] Reporte de resultados

### Autenticación (Media)
- [ ] Login con Google
- [ ] Vinculación de sesiones con usuario
- [ ] Persistencia de código en Firestore

### Persistencia de Programas (Crítico)
- [ ] Guardar programa con nombre y descripción
- [ ] Listar programas del usuario
- [ ] Abrir/cargar programa guardado
- [ ] Eliminar programa
- [ ] Auto-guardado periódico (30s)
- [ ] Modal de gestión de programas

---

## Orden de Desarrollo

### Semana 1

| Día | Tarea | Entregable |
|-----|-------|------------|
| 1 | Setup proyecto + Firebase | Proyecto Vue corriendo con Firebase |
| 2 | AST base + store Pinia | Tipos y estado central definidos |
| 3 | Frame Icónico (Vue Flow) | Drag-drop de nodos funcional |
| 4 | Frame Simbólico (CodeMirror) | Editor C con highlighting |
| 5 | Frame Intermedio (pseudocódigo) | Editor con palabras reservadas ES |

### Semana 2

| Día | Tarea | Entregable |
|-----|-------|------------|
| 6 | Sync bidireccional | Cambios en un frame actualizan los demás |
| 7 | Módulo de telemetría | Tracking de métricas funcionando |
| 8 | Integración compilador API | Ejecución de código C |
| 9 | Auth + persistencia | Login y guardado de programas |
| 10 | Auto-guardado + UI programas | Modal abrir/guardar, auto-guardado |
| 11 | Testing + bug fixes | Versión funcional |

**Total estimado: 11 días (~2.5 semanas)**

---

## Casos de Prueba (JSON)

```json
{
  "exerciseId": "suma-dos-numeros",
  "title": "Suma de dos números",
  "description": "Ingresar dos números y mostrar su suma",
  "testCases": [
    {
      "id": 1,
      "input": "5\n3",
      "expectedOutput": "8"
    },
    {
      "id": 2,
      "input": "10\n-5",
      "expectedOutput": "5"
    },
    {
      "id": 3,
      "input": "0\n0",
      "expectedOutput": "0"
    }
  ],
  "starterCode": {
    "pseudocodigo": "INICIO\n  LEER a\n  LEER b\n  ESCRIBIR a + b\nFIN",
    "codigoC": "#include <stdio.h>\n\nint main() {\n  // Tu código aquí\n  return 0;\n}"
  }
}
```

---

## API del Compilador (Judge0/Piston)

### Endpoint
```
POST https://api.judge0.com/submissions
```

### Request
```json
{
  "source_code": "#include <stdio.h>...",
  "language_id": 50,  // C (GCC 9.2.0)
  "stdin": "5\n3",
  "expected_output": "8"
}
```

### Response
```json
{
  "token": "abc123",
  "status": { "id": 1, "description": "Processing" }
}
```

### Polling
```
GET https://api.judge0.com/submissions/{token}
```

---

## Estructura de Archivos

```
bridgeprog/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── FrameIconico/
│   │   │   ├── FlowEditor.vue
│   │   │   ├── NodeTypes/
│   │   │   │   ├── StartNode.vue
│   │   │   │   ├── EndNode.vue
│   │   │   │   ├── ProcessNode.vue
│   │   │   │   ├── DecisionNode.vue
│   │   │   │   └── LoopNode.vue
│   │   │   └── index.ts
│   │   ├── FrameIntermedio/
│   │   │   ├── PseudocodeEditor.vue
│   │   │   └── index.ts
│   │   ├── FrameSimbolico/
│   │   │   ├── CodeEditor.vue
│   │   │   └── index.ts
│   │   ├── shared/
│   │   │   ├── SyncIndicator.vue
│   │   │   └── Toolbar.vue
│   │   ├── programs/
│   │   │   ├── ProgramList.vue      # Lista de programas guardados
│   │   │   ├── ProgramModal.vue     # Modal para abrir/guardar
│   │   │   └── ProgramItem.vue     # Item individual de programa
│   │   └── telemetry/
│   │       └── TelemetryPanel.vue
│   ├── composables/
│   │   ├── useAST.ts
│   │   ├── useSync.ts
│   │   ├── useTelemetry.ts
│   │   ├── useCompiler.ts
│   │   ├── useAuth.ts
│   │   └── usePrograms.ts          # Gestión de programas guardados
│   ├── stores/
│   │   ├── editorStore.ts
│   │   ├── telemetryStore.ts
│   │   ├── authStore.ts
│   │   └── programsStore.ts        # Estado de programas guardados
│   ├── services/
│   │   ├── firebase.ts
│   │   ├── compilerApi.ts
│   │   └── converter.ts
│   ├── types/
│   │   ├── ast.ts
│   │   ├── telemetry.ts
│   │   └── exercise.ts
│   ├── App.vue
│   └── main.ts
├── tests/
├── firebase.json
├── firestore.rules
├── storage.rules
├── package.json
├── tsconfig.json
├── vite.config.ts
└── plan.md
```

---

## Dependencias

```json
{
  "dependencies": {
    "vue": "^3.4",
    "pinia": "^2.1",
    "@vue-flow/core": "^1.33",
    "@vue-flow/background": "^1.3",
    "@vue-flow/controls": "^1.1",
    "@vue-flow/minimap": "^1.4",
    "codemirror": "^6.0",
    "@codemirror/lang-c": "^6.2",
    "@codemirror/theme-one-dark": "^6.1",
    "@codemirror/view": "^6.26",
    "@codemirror/state": "^6.4",
    "firebase": "^10.8",
    "vuefire": "^3.1",
    "axios": "^1.6"
  }
}
```

---

## Firebase Config

### Servicios habilitados
- Firestore Database
- Authentication (Google provider)
- Storage (para futuro)

### Reglas de seguridad

**firestore.rules**
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

**storage.rules**
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

---

## Métricas de Éxito MVP

| Criterio | Indicador |
|----------|-----------|
| Funcionalidad core | Los 3 frames se sincronizan correctamente |
| Telemetría | Se registran al menos 5 métricas por sesión |
| Compilación | Código C se ejecuta y retorna resultado |
| Casos de prueba | JSON se procesa y valida output |
| Programas | Usuario puede guardar, abrir y eliminar programas |
| Auto-guardado | Programa se guarda automáticamente cada 30s |

---

## Próximos Pasos Post-MVP

1. Dashboard de analytics para docentes
2. Banco de ejercicios compartido
3. Integración con tutor IA
4. Modo offline con PWA
5. Exportación de datos para SPSS/R (Chi cuadrado)
6. App móvil con Ionic

---

## Referencias Teóricas

- **Andamiaje cognitivo**: Bruner (caffolded scaffolding)
- **Triple código**: Bermúdez (icónico, proposicional, perceptual)
- **Aprendizaje basado en Skinner**: Feedback inmediato
- **Triangulación metodológica**: Mix métodos cuantitativo/cualitativo

---

## Documento Base

Este plan se basa en las especificaciones del documento:

**`BridgeProg_ Arquitectura de Andamiaje Digital y Telemetría Pedagógica.md`**

### Síntesis del Documento

BridgeProg es un software de **andamiaje digital** que:
1. **Tres Frames Sincronizados**: Icónico (diagrama), Intermedio (pseudocódigo ES), Simbólico (código C)
2. **Base AST**: Representación Intermedia que sincroniza los tres frames
3. **Módulo de Telemetría**: Recolecta datos para investigación académica
4. **Feedback Inmediato**: Máquina de enseñanza tipo Skinner

### Variables de Investigación

**A. Rendimiento Académico**
- Margen de error sintáctico
- Margen de error lógico (semántico)
- Nivel de logro en resolución (% casos exitosos)

**B. Proceso Cognitivo**
- Tiempo de permanencia por frame
- Sentido de la edición (origen del algoritmo)
- Frecuencia de sincronización activa

**C. Interacción**
- Mapa de clics e interacciones
- Uso de asistencia IA

---

*Documento generado: Marzo 2026*
*Proyecto: BridgeProg - Tesis UNLA*
