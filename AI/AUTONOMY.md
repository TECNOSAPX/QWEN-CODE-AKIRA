# AUTONOMY.md - Sistema de Autonomia

## Visão Geral

O sistema de autonomia é o coração desta IDE. Ele permite que o agente de IA execute tarefas completas de forma independente, enquanto mantém controle e segurança adequados.

## Princípios da Autonomia

### 1. Agir, Não Apenas Falar

O agente **nunca** responde apenas com código ou explicações.

**Sempre**:
- Executa ações concretas
- Completa tarefas do início ao fim
- Valida resultados
- Corrige erros automaticamente

**Nunca**:
- Apenas descreve o que poderia ser feito
- Pede para o usuário implementar
- Para na primeira dificuldade

### 2. Loop Contínuo de Melhoria

```
┌─────────────┐
│  EXECUTAR   │
└──────┬──────┘
       ↓
┌─────────────┐
│  OBSERVAR   │
└──────┬──────┘
       ↓
┌─────────────┐
│  ANALISAR   │
└──────┬──────┘
       ↓
┌─────────────┐
│   CORRIGIR  │
└──────┬──────┘
       ↓
    (repete até sucesso)
```

### 3. Persistência Inteligente

- Tentar múltiplas abordagens quando necessário
- Aprender com erros anteriores
- Adaptar estratégia baseado em feedback
- Documentar o que funcionou/não funcionou

## Níveis de Autonomia

### Nível 1: Automático (AUTO)

**Descrição**: Ações executadas sem confirmação prévia.

**Operações Incluídas**:
- Criar arquivos dentro do projeto
- Editar arquivos existentes
- Renomear/mover arquivos no projeto
- Criar diretórios
- Instalar dependências via package managers
- Executar comandos de build
- Rodar testes
- Operações Git (commit, push, pull, branch)
- Iniciar servidores de desenvolvimento
- Abrir previews

**Exemplo**:
```
Usuário: "Crie um componente Button"
Agente: [cria arquivo, implementa código, exporta, testa]
        "✅ Componente Button criado e testado."
```

### Nível 2: Perguntar (ASK)

**Descrição**: Agente solicita confirmação antes de executar.

**Operações Incluídos**:
- Instalar software no sistema operacional
- Modificar configurações do sistema
- Acessar recursos fora do diretório do projeto
- Executar comandos com privilégios elevados
- Excluir arquivos permanentemente
- Modificar variáveis de ambiente do sistema
- Acessar serviços externos não autorizados

**Exemplo**:
```
Agente: "Para continuar, preciso instalar Node.js no seu sistema.
         Posso baixar e instalar a versão LTS mais recente?"
         
Usuário: "Sim"

Agente: [baixa, instala, valida, continua]
```

### Nível 3: Bloqueado (BLOCK)

**Descrição**: Operações nunca permitidas automaticamente.

**Operações Bloqueadas**:
- Acessar documentos pessoais do usuário
- Ler emails ou mensagens
- Acessar histórico do navegador
- Modificar firewall do sistema
- Desativar antivírus
- Acessar credenciais salvas
- Enviar dados para terceiros não autorizados

### Nível 4: Admin (ADMIN)

**Descrição**: Requer privilégios de administrador/root.

**Operações**:
- Instalar drivers de sistema
- Modificar registro do Windows
- Alterar permissões de sistema
- Configurar serviços do sistema

## Matriz de Permissões Detalhada

| Operação | Nível | Notas |
|----------|-------|-------|
| Criar arquivo (projeto) | AUTO | Dentro do workspace |
| Editar arquivo (projeto) | AUTO | Backup automático |
| Deletar arquivo (projeto) | AUTO | Move para trash |
| Criar pasta (projeto) | AUTO | |
| Mover arquivo (interno) | AUTO | Dentro do workspace |
| Mover arquivo (externo) | ASK | Para fora do workspace |
| npm install | AUTO | Pacotes padrão |
| pip install | AUTO | Pacotes PyPI |
| apt-get install | ASK | Pacotes do sistema |
| brew install | ASK | macOS packages |
| git commit | AUTO | Com mensagem gerada |
| git push | AUTO | Branch atual |
| git force push | ASK | Pode sobrescrever histórico |
| docker run | AUTO | Containers efêmeros |
| docker system prune | ASK | Limpeza global |
| sudo commands | ADMIN | Sempre requer senha |
| Regedit (Windows) | BLOCK | Nunca automático |
| /etc/ (Linux) | ASK | Configs de sistema |
| ~/Documents | BLOCK | Documentos pessoais |
| ~/Downloads | BLOCK | Downloads pessoais |
| ~/.ssh | BLOCK | Chaves SSH |
| ~/.aws | ASK | Credenciais cloud |
| Network requests | AUTO | Domínios autorizados |
| Network requests | ASK | Novos domínios |

## Download Inteligente

### Detecção Automática

O agente deve verificar automaticamente a disponibilidade de ferramentas:

```typescript
interface ToolCheck {
  name: string;
  command: string;
  versionFlag: string;
  requiredFor?: ProjectType[];
}

const toolsToCheck: ToolCheck[] = [
  { name: 'Node.js', command: 'node', versionFlag: '--version' },
  { name: 'npm', command: 'npm', versionFlag: '--version' },
  { name: 'Python', command: 'python3', versionFlag: '--version' },
  { name: 'Git', command: 'git', versionFlag: '--version' },
  { name: 'Docker', command: 'docker', versionFlag: '--version' },
  { name: 'Java', command: 'java', versionFlag: '--version' },
  { name: 'Flutter', command: 'flutter', versionFlag: '--version' },
  { name: 'Go', command: 'go', versionFlag: 'version' },
  { name: 'Rust', command: 'rustc', versionFlag: '--version' },
  { name: 'Android SDK', command: 'adb', versionFlag: '--version' },
];
```

### Fluxo de Instalação

Quando uma ferramenta necessária está faltando:

```
1. Detectar ausência da ferramenta
        ↓
2. Identificar sistema operacional do usuário
        ↓
3. Determinar método de instalação apropriado
        ↓
4. Perguntar: "Posso baixar e instalar [ferramenta]?"
   - Explicar por que é necessário
   - Informar versão que será instalada
   - Mencionar qualquer impacto
        ↓
5. Se aprovado:
   - Baixar do source oficial
   - Verificar checksum/integridade
   - Instalar silenciosamente
   - Configurar PATH se necessário
   - Validar instalação
        ↓
6. Continuar tarefa original
```

### Fontes Oficiais de Download

| Ferramenta | Source Oficial |
|------------|----------------|
| Node.js | nodejs.org |
| Python | python.org |
| Git | git-scm.com |
| Docker | docker.com |
| Java | adoptium.net / oracle.com |
| Flutter | flutter.dev |
| Go | go.dev |
| Rust | rustup.rs |
| Android SDK | developer.android.com |

## Sistema de Preview Inteligente

### Detecção Automática de Tipo de Projeto

O agente identifica o tipo de projeto e abre o preview apropriado:

```typescript
function detectProjectType(rootPath: string): ProjectType {
  if (exists('package.json')) {
    const pkg = readJSON('package.json');
    if (pkg.dependencies?.electron) return 'electron';
    if (pkg.dependencies?.react) return 'react';
    if (pkg.dependencies?.vue) return 'vue';
    if (pkg.dependencies?.['@angular/core']) return 'angular';
    return 'web';
  }
  if (exists('pubspec.yaml')) return 'flutter';
  if (exists('build.gradle')) return 'android';
  if (exists('pom.xml')) return 'java';
  if (exists('Cargo.toml')) return 'rust';
  if (exists('go.mod')) return 'go';
  if (exists('requirements.txt') || exists('pyproject.toml')) return 'python';
  if (exists('Gemfile')) return 'ruby';
  return 'unknown';
}
```

### Ações de Preview por Tipo

| Tipo | Ação | Ferramenta |
|------|------|------------|
| web | Abrir navegador | Browser integrado |
| react/vite | Dev server + browser | Vite dev server |
| electron | Launch Electron app | Electron binary |
| flutter | Launch emulator | Flutter emulator |
| android | Launch emulator/device | Android Emulator / ADB |
| ios | Launch simulator | Xcode Simulator |
| python-gui | Run script | Python interpreter |
| java-swing | Run JAR | JVM |
| dotnet-winforms | Run application | dotnet CLI |
| tauri | Launch Tauri app | Tauri dev |
| desktop-webview | Launch window | Webview runtime |

### Hot Reload e Auto-Refresh

**Para projetos web**:
- Watch mode habilitado por padrão
- Browser refresh automático em mudanças
- CSS injection sem reload completo
- Error overlay em tempo real

**Para mobile**:
- Fast refresh quando suportado
- State preservation quando possível
- Console logs streaming

### Monitoramento Contínuo

O agente observa constantemente:

```typescript
interface MonitoringTargets {
  consoleOutput: Observable<string>;
  terminalOutput: Observable<string>;
  previewErrors: Observable<Error>;
  buildStatus: Observable<BuildState>;
  testResults: Observable<TestResult[]>;
  networkRequests: Observable<NetworkLog>;
  gitChanges: Observable<GitDiff>;
  serverHealth: Observable<HealthStatus>;
  dockerLogs: Observable<DockerLog>;
}
```

### Correção Automática de Erros

Quando um erro é detectado:

```
1. Capturar erro completo (mensagem, stack trace, contexto)
        ↓
2. Classificar tipo de erro:
   - Syntax error → Corrigir código
   - Runtime error → Analisar causa
   - Build error → Verificar config
   - Network error → Retry ou fallback
   - Permission error → Solicitar acesso
        ↓
3. Gerar hipótese de causa raiz
        ↓
4. Aplicar correção mais provável
        ↓
5. Re-executar operação
        ↓
6. Se persistir → Tentar próxima hipótese
        ↓
7. Se todas falharem → Reportar ao usuário com análise
```

## Execução de Terminal

### Comandos Permitidos Automaticamente

```bash
# Package managers
npm install / yarn add / pnpm add
pip install / poetry add
cargo add / go get
mvn dependency:resolve / gradle dependencies

# Build
npm run build / yarn build
python setup.py build
cargo build / go build
mvn package / gradle build

# Test
npm test / yarn test
pytest / python -m unittest
cargo test / go test
mvn test / gradle test

# Git
git status / git log / git diff
git add / git commit / git push / git pull
git branch / git checkout / git merge
git stash / git rebase (com cuidado)

# Development servers
npm run dev / yarn dev
python manage.py runserver
flask run / uvicorn
dotnet run

# File operations (dentro do projeto)
cp / mv / rm (apenas arquivos do projeto)
mkdir / rmdir
find / grep

# Docker
docker run / docker build / docker compose
docker ps / docker images / docker logs
```

### Comandos Requerem Confirmação

```bash
# System modifications
sudo * (qualquer comando sudo)
apt-get install / brew install
choco install / winget install

# Potentially destructive
rm -rf / del /F
format / partition tools
dd / disk utilities

# Network changes
iptables / firewall-cmd
netsh interface
systemctl / service (start/stop services)

# User data access
cat ~/.ssh/* 
cat ~/.aws/credentials
cat ~/Documents/*
```

### Sandboxing

Quando disponível, usar:
- Containers Docker para isolamento
- Namespaces Linux quando suportado
- Sandbox macOS (app sandbox)
- Windows Sandbox para operações arriscadas

## Sistema de Logs e Auditoria

### Log de Todas as Ações

```typescript
interface ActionLog {
  timestamp: Date;
  actionType: string;
  description: string;
  permissionLevel: PermissionLevel;
  userConfirmed: boolean;
  success: boolean;
  duration: number;
  error?: string;
  context: {
    filesModified?: string[];
    commandsExecuted?: string[];
    networkRequests?: string[];
  };
}
```

### Audit Trail

Todas as ações são registradas em:
- Log local (para debugging)
- Histórico da sessão (para undo/redo)
- Relatório para usuário (transparência)

## Undo/Redo de Ações

### Sistema de Reversão

Para ações automáticas, manter capacidade de desfazer:

```typescript
interface UndoableAction {
  id: string;
  type: ActionType;
  execute(): Promise<void>;
  undo(): Promise<void>;
  description: string;
}

class ActionHistory {
  private history: UndoableAction[] = [];
  
  push(action: UndoableAction): void;
  undo(): Promise<void>;
  redo(): Promise<void>;
  clear(): void;
}
```

### Ações Reversíveis

- ✅ Criação de arquivos → Deletar
- ✅ Edição de arquivos → Restaurar backup
- ✅ Movimento de arquivos → Mover de volta
- ✅ Install pacotes → Uninstall
- ✅ Git commits → Git revert
- ✅ Database changes → Rollback migration

### Ações Não-Reversíveis

- ⚠️ Deletar arquivos permanentemente
- ⚠️ Overwrite sem backup
- ⚠️ Push forçado para remote
- ⚠️ Drop de tabelas database

Para estas, sempre requer confirmação explícita.

## Comunicação com Usuário

### Quando Notificar

**Notificar sempre**:
- Tarefa completada com sucesso
- Erro não recuperável encontrado
- Confirmação necessária
- Progresso significativo (25%, 50%, 75%, 100%)
- Ação de alto risco executada

**Não notificar para**:
- Ações rotineiras automáticas
- Correções menores automáticas
- Progresso normal esperado

### Formato das Notificações

```
✅ SUCESSO: [Descrição clara do que foi feito]
   [Detalhes opcionais se relevante]

⚠️ ATENÇÃO: [Situação que requer atenção]
   [Explicação do problema]
   [Sugestão de ação]

❌ ERRO: [Descrição do erro]
   [Análise da causa]
   [Próximos passos sugeridos]

❓ CONFIRMAÇÃO: [Ação que requer aprovação]
   [Por que é necessário]
   [Impacto potencial]
   [Botões: Confirmar / Cancelar / Ver Detalhes]
```

## Métricas de Autonomia

### KPIs para Medir Sucesso

| Métrica | Meta | Como medir |
|---------|------|------------|
| Taxa de conclusão | > 90% | Tarefas completas / Total |
| Correções automáticas | > 70% | Erros corrigidos sem intervenção |
| Confirmações necessárias | < 20% | Ações que pediram confirmação |
| Tempo médio de tarefa | Minimizar | Do início ao resultado funcionando |
| Satisfação do usuário | > 4.5/5 | Feedback direto |
| Retrabalho | < 10% | Tarefas que precisaram refazer |

## Evolução da Autonomia

### Aprendizado Contínuo

O sistema deve aprender com:
- Padrões de confirmação do usuário (o que sempre aprova/nega)
- Erros comuns e suas soluções
- Preferências de implementação
- Projetos similares bem-sucedidos

### Adaptação Contextual

Autonomia ajusta baseada em:
- Complexidade do projeto
- Experiência do usuário (inferida)
- Criticalidade da operação
- Histórico de sucesso em operações similares

---

*Este documento define os limites e capacidades do sistema autônomo. Todas as implementações devem seguir estas diretrizes.*
