# UI_GUIDELINES.md - Diretrizes de Interface e Experiência do Usuário

## Visão Geral

Este documento define as diretrizes de design, componentes de interface e padrões de experiência do usuário para a IDE.

## Princípios de Design

### 1. Foco no Código

- O editor de código é o elemento central
- UI chrome deve ser mínimo e não intrusivo
- Painéis laterais podem ser ocultados
- Modo zen (full-screen no código) disponível

### 2. Feedback Imediato

- Toda ação tem reação visual
- Loading states claros
- Progress indicators para operações longas
- Confirmação visual de sucesso/erro

### 3. Consistência

- Padrões consistentes em toda aplicação
- Atalhos de teclado lógicos e memoráveis
- Terminologia consistente
- Comportamentos previsíveis

### 4. Acessibilidade

- Suporte a temas claro/escuro/alto contraste
- Tamanhos de fonte ajustáveis
- Navegação por teclado completa
- Screen reader compatibility

### 5. Performance Percebida

- Skeleton screens durante loading
- Operações assíncronas não bloqueiam UI
- Animações suaves (60fps)
- Transições com propósito

## Layout Principal

```
┌─────────────────────────────────────────────────────────────────┐
│                        TITLE BAR                                │
│  [☰] [← →]  File Edit View Go Run Terminal Help        [🔍] [⚙] │
├─────────┬───────────────────────────────────────┬───────────────┤
│         │                                       │               │
│  FILE   │            CODE EDITOR                │    CHAT /     │
│ TREE    │                                       │    AI PANEL   │
│         │                                       │               │
│         │                                       │               │
│         │                                       │               │
│         │                                       │               │
├─────────┴───────────────────────────────────────┴───────────────┤
│                         STATUS BAR                              │
│  [Branch] [● Errors: 2] [⚠ Warnings: 5]  Ln 42, Col 18  UTF-8  │
└─────────────────────────────────────────────────────────────────┘
```

### Áreas Principais

1. **Title Bar** (topo)
   - Menu principal
   - Navegação (back/forward)
   - Search global
   - Settings

2. **Sidebar Esquerda** (File Tree)
   - Explorador de arquivos
   - Search
   - Source Control
   - Debug
   - Extensions

3. **Editor Central** (Code Editor)
   - Tabs de arquivos abertos
   - Área de edição principal
   - Minimap (opcional)
   - Breadcrumbs

4. **Sidebar Direita** (AI Panel)
   - Chat com IA
   - Contexto da sessão
   - Sugestões inline
   - Histórico

5. **Status Bar** (base)
   - Status do Git
   - Errors/Warnings
   - Cursor position
   - Encoding/Language

6. **Terminal Panel** (bottom, toggleable)
   - Terminal integrado
   - Output
   - Debug Console
   - Problems

## Componentes de Interface

### 1. Editor de Código

#### Requisitos Funcionais

```typescript
interface CodeEditorProps {
  // Conteúdo
  value: string;
  language: LanguageId;
  readOnly?: boolean;
  
  // Visual
  theme: EditorTheme;
  fontSize: number;
  fontFamily: string;
  minimap?: boolean;
  lineNumbers: 'on' | 'off' | 'relative';
  
  // Comportamento
  wordWrap: boolean;
  autoSave: boolean;
  formatOnSave: boolean;
  tabSize: number;
  
  // IA Features
  inlineSuggestions: boolean;
  aiHighlighting: boolean;
}
```

#### Features Essenciais

- **Syntax Highlighting**: Para 100+ linguagens
- **IntelliSense**: Autocomplete contextual
- **Error Squiggles**: Erros em tempo real
- **Code Folding**: Collapse/expand blocks
- **Multi-cursor**: Edição em múltiplos lugares
- **Find/Replace**: Com regex e case sensitivity
- **Go to Definition**: Navegação rápida
- **Peek Definition**: Ver definição sem sair
- **Rename Symbol**: Refatoração segura
- **Format Document**: Formatação automática

#### Integrações IA

```typescript
interface AIFeatures {
  // Inline suggestions (tipo Copilot)
  ghostText: {
    enabled: boolean;
    triggerDelay: number; // ms antes de mostrar
    opacity: number;
  };
  
  // Chat contextual
  chatSelection: {
    enabled: boolean;
    shortcut: string; // Ctrl+Shift+L
  };
  
  // Explicar código
  explainCode: {
    enabled: boolean;
    shortcut: string;
  };
  
  // Gerar testes
  generateTests: {
    enabled: boolean;
    shortcut: string;
  };
  
  // Refatorar
  refactor: {
    enabled: boolean;
    suggestions: RefactorSuggestion[];
  };
}
```

### 2. Terminal Integrado

#### Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  [+] [×]  bash ───────────────────────────────────── [⋮] [⏏]   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  user@machine:/workspace$ npm install                           │
│                                                                 │
│  added 142 packages in 3s                                       │
│                                                                 │
│  user@machine:/workspace$ █                                     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

#### Features

- Múltiplos terminais (tabs)
- Split terminal (vertical/horizontal)
- Search history
- Link detection (URLs, file paths)
- Command palette integration
- Custom profiles (bash, zsh, pwsh, etc.)
- Shell integration (decorated prompts)

### 3. AI Chat Panel

#### Layout

```
┌─────────────────────────────────────────┐
│  🤖 AI Assistant              [🗑][⚙]   │
├─────────────────────────────────────────┤
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ 👤 You                          │   │
│  │ Crie um componente Button       │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ 🤖 Assistant                    │   │
│  │ Vou criar um componente Button  │   │
│  │ reutilizável com TypeScript...  │   │
│  │                                 │   │
│  │ [📄 button.tsx] [▶ Run] [💾]   │   │
│  └─────────────────────────────────┘   │
│                                         │
├─────────────────────────────────────────┤
│  ┌─────────────────────────────────┐   │
│  │ Digite sua mensagem...    [➤]  │   │
│  └─────────────────────────────────┘   │
│  [📎] [📷] [🎤]                        │
└─────────────────────────────────────────┘
```

#### Features

- Conversa contextual (aware do código aberto)
- Attachments (imagens, arquivos)
- Code blocks com syntax highlighting
- Action buttons nos blocos de código:
  - [Apply] - Aplica mudanças ao arquivo
  - [Copy] - Copia código
  - [Run] - Executa código
  - [New File] - Cria novo arquivo
- Histórico de conversas
- Pin conversations

#### Mensagens da IA

```typescript
interface AIMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: MessageContent[];
  timestamp: Date;
  
  // Metadata
  relatedFiles?: string[];
  actions?: Action[];
  status?: 'thinking' | 'streaming' | 'complete' | 'error';
}

interface Action {
  type: 'apply_code' | 'run_command' | 'open_file' | 'create_file';
  label: string;
  icon: string;
  payload: any;
}
```

### 4. Preview Panel

#### Tipos de Preview

**Web Preview:**
```
┌─────────────────────────────────────────┐
│  🔒 localhost:3000        [↻][📱][⛶]   │
├─────────────────────────────────────────┤
│                                         │
│           [App Content]                 │
│                                         │
│                                         │
└─────────────────────────────────────────┘
```

**Features:**
- Browser integrado (Chromium-based)
- Responsive modes (mobile, tablet, desktop)
- DevTools integration
- Network inspection
- Console integration
- Screenshot capture

**Mobile Preview:**
- Emulador integrado ou conexão ADB
- Hot reload
- Touch simulation
- Device frame opcional

### 5. File Explorer

#### Estrutura

```
📁 workspace/
├── 📁 src/
│   ├── 📁 components/
│   │   ├── 📄 Button.tsx
│   │   └── 📄 Input.tsx
│   ├── 📁 pages/
│   │   └── 📄 Home.tsx
│   └── 📄 App.tsx
├── 📁 public/
│   └── 📄 index.html
├── 📄 package.json
└── 📄 tsconfig.json
```

#### Features

- Tree view com nested folders
- Drag and drop
- Context menu completo
- Multi-select
- Quick open (Ctrl+P)
- Recent files
- Bookmarks/favorites
- File icons por tipo
- Git status indicators (cores)

#### Context Menu Items

```
Novo Arquivo
Nova Pasta
─────────
Abrir
Abrir com...
─────────
Renomear
Copiar Caminho
─────────
Copiar
Colar
─────────
Excluir
─────────
Git →
Comparar com...
```

### 6. Git Integration UI

#### Source Control Sidebar

```
┌─────────────────────────────────────────┐
│  SOURCE CONTROL           [⋮] [↻]      │
├─────────────────────────────────────────┤
│                                         │
│  main ↓1 ↑2                             │
│  ─────────────────                      │
│  Mudanças para Commit (3)               │
│    M  src/components/Button.tsx         │
│    A  src/components/Input.tsx          │
│    D  src/utils/old.ts                  │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ Mensagem do commit...           │   │
│  │                                 │   │
│  │ [Commit] [Commit & Push]        │   │
│  └─────────────────────────────────┘   │
│                                         │
└─────────────────────────────────────────┘
```

#### Diff Viewer

```
┌─────────────────────────────────────────────────────────────────┐
│  Button.tsx - Changes                                           │
├─────────────────────────────────────────────────────────────────┤
│  @@ -15,7 +15,9 @@                                              │
│                                                                 │
│  -  const Button = ({ children }: ButtonProps) => {             │
│  +  const Button = ({                                          │
│  +    children,                                                │
│  +    variant = 'primary'                                      │
│  +  }: ButtonProps) => {                                        │
│                                                                 │
│       return (                                                  │
│  -      <button className="btn">{children}</button>             │
│  +      <button className={`btn btn-${variant}`}>               │
│  +        {children}                                            │
│  +      </button>                                               │
│       }                                                         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

#### Git Graph

```
*   8f3a2b1 (HEAD -> main) Merge pull request #42
|\
| * 5c7d9e2 (feature/new-button) Add variant prop
| * 3a1b8c4 Update Button styles
|/
* 7e2f4a9 Initial commit
```

### 7. Debug UI

#### Debug Toolbar

```
┌─────────────────────────────────────────────────────────────────┐
│  [▶ Continue] [⏭ Step Over] [⏬ Step Into] [⏫ Step Out] [⏹ Stop]│
└─────────────────────────────────────────────────────────────────┘
```

#### Debug Panels

**Variables:**
```
┌─────────────────────────────────────────┐
│ VARIABLES                               │
├─────────────────────────────────────────┤
│ ▶ this                                  │
│ ▶ props                                 │
│   state: "loading"                      │
│   count: 42                             │
│   items: Array(3)                       │
└─────────────────────────────────────────┘
```

**Call Stack:**
```
┌─────────────────────────────────────────┐
│ CALL STACK                              │
├─────────────────────────────────────────┤
│ handleClick Button.tsx:45               │
│ onClick Input.tsx:23                    │
│ processEvent dom.js:156                 │
└─────────────────────────────────────────┘
```

**Breakpoints:**
```
┌─────────────────────────────────────────┐
│ BREAKPOINTS                    [＋]     │
├─────────────────────────────────────────┤
│ ☑ Button.tsx:45                         │
│ ☑ utils.ts:12                           │
│ ☐ api.ts:89                             │
└─────────────────────────────────────────┘
```

### 8. Command Palette

```
┌─────────────────────────────────────────────────────────────────┐
│  > _                                                            │
├─────────────────────────────────────────────────────────────────┤
│  File: New File                                                 │
│  File: Open File...                                             │
│  File: Save                                                     │
│  File: Save All                                                 │
│  ────────────────────────────────────────────────────────────   │
│  Edit: Undo                                                     │
│  Edit: Redo                                                     │
│  Edit: Find                                                     │
│  Edit: Replace                                                  │
│  ────────────────────────────────────────────────────────────   │
│  AI: Ask AI...                                                  │
│  AI: Explain Selection                                          │
│  AI: Generate Tests                                             │
│  AI: Refactor Selection                                         │
│  ────────────────────────────────────────────────────────────   │
│  Git: Commit                                                    │
│  Git: Push                                                      │
│  Git: Pull                                                      │
│  Git: Switch Branch...                                          │
└─────────────────────────────────────────────────────────────────┘
```

**Atalho:** `Ctrl+Shift+P` ou `Cmd+Shift+P`

### 9. Notifications & Toasts

#### Tipos de Notificação

**Info:**
```
┌─────────────────────────────────────────┐
│ ℹ️  Build completed successfully    [×] │
└─────────────────────────────────────────┘
```

**Success:**
```
┌─────────────────────────────────────────┐
│ ✅  Tests passed (42/42)            [×] │
└─────────────────────────────────────────┘
```

**Warning:**
```
┌─────────────────────────────────────────┐
│ ⚠️  Deprecated API usage detected   [×] │
│    View details →                       │
└─────────────────────────────────────────┘
```

**Error:**
```
┌─────────────────────────────────────────┐
│ ❌  Build failed                    [×] │
│    TypeError: Cannot read property...   │
│    [View Log] [Retry]                   │
└─────────────────────────────────────────┘
```

**Confirmation:**
```
┌─────────────────────────────────────────┐
│ 🤔  Install 42 new packages?        [×] │
│    This will modify package.json        │
│                                         │
│    [Cancel]  [Install]                  │
└─────────────────────────────────────────┘
```

#### Posicionamento

- Toasts: Canto inferior direito
- Modais: Centro da tela
- Banners: Topo da área de conteúdo
- Inline: Dentro do contexto relevante

### 10. Settings UI

#### Categories

```
┌──────────────────┬─────────────────────────────────────────────┐
│                  │  Editor                                     │
│  ⚙ General      │  ─────────────────────────────────────────  │
│  📝 Editor      │  Font Size: [14    ▼]                       │
│  🎨 Theme       │  Font Family: [Fira Code ▼]                 │
│  ⌨️ Keyboard    │  Tab Size: [2      ▼]                       │
│  🤖 AI          │  Word Wrap: [✓]                             │
│  🔧 Tools       │  Minimap: [✓]                               │
│  🔐 Security    │  Auto Save: [afterDelay ▼]                  │
│                  │                                             │
│                  │  AI Settings                                │
│                  │  ─────────────────────────────────────────  │
│                  │  Model: [GPT-4 ▼]                           │
│                  │  Inline Suggestions: [✓]                    │
│                  │  Auto-accept: [ ]                           │
│                  │  Context Length: [medium ▼]                 │
└──────────────────┴─────────────────────────────────────────────┘
```

## Temas e Cores

### Paleta de Cores

**Dark Theme (Padrão):**
```css
:root {
  --bg-primary: #1e1e1e;
  --bg-secondary: #252526;
  --bg-tertiary: #2d2d2d;
  
  --text-primary: #cccccc;
  --text-secondary: #858585;
  --text-accent: #007acc;
  
  --border: #3c3c3c;
  
  --success: #4ec9b0;
  --warning: #cca700;
  --error: #f48771;
  --info: #569cd6;
  
  --syntax-keyword: #569cd6;
  --syntax-string: #ce9178;
  --syntax-function: #dcdcaa;
  --syntax-comment: #6a9955;
}
```

**Light Theme:**
```css
:root {
  --bg-primary: #ffffff;
  --bg-secondary: #f3f3f3;
  --bg-tertiary: #e8e8e8;
  
  --text-primary: #333333;
  --text-secondary: #6c6c6c;
  --text-accent: #0066b8;
  
  --border: #e0e0e0;
  
  --success: #2e7d32;
  --warning: #f57c00;
  --error: #d32f2f;
  --info: #1976d2;
}
```

### Syntax Highlighting Tokens

```typescript
interface SyntaxTokens {
  keyword: string;      // if, else, function, return
  control: string;      // for, while, switch
  operator: string;     // +, -, *, /, =, ==
  number: string;       // 42, 3.14
  string: string;       // "hello", 'world'
  comment: string;      // // comment, /* block */
  function: string;     // function names
  class: string;        // class names
  variable: string;     // variable names
  parameter: string;    // function parameters
  property: string;     // object properties
  type: string;         // types, interfaces
  tag: string;          // HTML/JSX tags
  attribute: string;    // HTML attributes
}
```

## Atalhos de Teclado

### Globais

| Atalho | Ação |
|--------|------|
| `Ctrl+P` | Quick Open File |
| `Ctrl+Shift+P` | Command Palette |
| `Ctrl+Shift+F` | Search in Files |
| `Ctrl+` ` | Toggle Terminal |
| `Ctrl+B` | Toggle Sidebar |
| `Ctrl+W` | Close Editor |
| `Ctrl+S` | Save |
| `Ctrl+Shift+S` | Save As |
| `Ctrl+Z` | Undo |
| `Ctrl+Y` | Redo |
| `Ctrl+F` | Find |
| `Ctrl+H` | Replace |
| `Ctrl+/` | Toggle Comment |
| `F11` | Full Screen |
| `Esc` | Clear Focus / Close Modal |

### Editor

| Atalho | Ação |
|--------|------|
| `Ctrl+D` | Select Next Occurrence |
| `Ctrl+K Ctrl+D` | Move Selection to Next Occurrence |
| `Alt+↑/↓` | Move Line Up/Down |
| `Shift+Alt+↑/↓` | Copy Line Up/Down |
| `Ctrl+Enter` | Insert Line Below |
| `Ctrl+Shift+Enter` | Insert Line Above |
| `F12` | Go to Definition |
| `Alt+F12` | Peek Definition |
| `Ctrl+T` | Go to Symbol |
| `Ctrl+G` | Go to Line |
| `Ctrl+Home` | Go to Beginning |
| `Ctrl+End` | Go to End |

### IA

| Atalho | Ação |
|--------|------|
| `Ctrl+Shift+L` | Chat with Selection |
| `Ctrl+Shift+E` | Explain Selection |
| `Ctrl+Shift+T` | Generate Tests |
| `Ctrl+Shift+R` | Refactor Selection |
| `Tab` (ghost text) | Accept Suggestion |
| `Esc` (ghost text) | Dismiss Suggestion |

## Animações e Transições

### Durações

```css
:root {
  --duration-fast: 150ms;
  --duration-normal: 250ms;
  --duration-slow: 400ms;
  
  --ease-default: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-enter: cubic-bezier(0, 0, 0.2, 1);
  --ease-exit: cubic-bezier(0.4, 0, 1, 1);
}
```

### Animações Comuns

**Fade In:**
```css
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
```

**Slide In:**
```css
@keyframes slideInRight {
  from { transform: translateX(100%); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}
```

**Pulse (para loading):**
```css
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
```

**Shake (para erro):**
```css
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-5px); }
  75% { transform: translateX(5px); }
}
```

## Responsividade

### Breakpoints

```typescript
const breakpoints = {
  mobile: 480,
  tablet: 768,
  desktop: 1024,
  wide: 1440,
};
```

### Comportamento por Tamanho

**Desktop (> 1024px):**
- Todas as sidebars visíveis
- Multiple editor groups
- Full feature set

**Tablet (768px - 1024px):**
- Sidebar única por vez
- Editor principal prioritário
- Algumas features ocultas

**Mobile (< 768px):**
- Apenas editor visível
- Sidebars em overlay
- Menu hamburger
- Features essenciais apenas

## Acessibilidade

### WCAG Compliance

- **Contraste**: Mínimo 4.5:1 para texto normal
- **Foco**: Indicador de foco visível
- **Navegação**: Completa via teclado
- **ARIA**: Labels e roles apropriados
- **Screen Readers**: Compatibilidade testada

### Keyboard Navigation

```typescript
// Trap focus em modais
function trapFocus(element: HTMLElement) {
  const focusableElements = element.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];
  
  element.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      if (e.shiftKey && document.activeElement === firstElement) {
        e.preventDefault();
        lastElement.focus();
      } else if (!e.shiftKey && document.activeElement === lastElement) {
        e.preventDefault();
        firstElement.focus();
      }
    }
  });
}
```

---

*Estas diretrizes devem ser seguidas em todas as implementações de UI para garantir consistência e qualidade.*
