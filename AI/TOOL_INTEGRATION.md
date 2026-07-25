# Tool Integration & Agent Capabilities

## Visão Geral

Este documento define como o agente de IA integra-se com ferramentas externas, invoca funções do sistema e executa workflows autônomos.

---

## 1. Conceitos Fundamentais

### 1.1 Tool Use / Tool Calling
**Definição:** Mecanismo pelo qual a IA chama/utiliza ferramentas externas para executar ações além da geração de texto.

**Características:**
- A IA identifica a necessidade de uma ferramenta
- Seleciona a ferramenta apropriada
- Prepara os parâmetros corretos
- Executa a chamada
- Processa o resultado

**Exemplos no contexto da IDE:**
```yaml
ferramentas_disponiveis:
  - file_system: criar, ler, editar, mover, deletar arquivos
  - terminal: executar comandos shell
  - package_manager: npm, pip, maven, gradle
  - version_control: git operations
  - debugger: breakpoints, step-through, inspect
  - server: iniciar, parar, monitorar servidores
  - database: sqlite, postgres, mysql queries
  - container: docker operations
  - emulator: android, ios emulators
  - browser: abrir, controlar navegadores
```

### 1.2 Function Calling
**Definição:** Quando a IA invoca funções específicas do sistema ou API.

**Diferença para Tool Calling:**
- **Tool Calling:** Mais genérico, pode envolver serviços externos
- **Function Calling:** Mais específico, invoca funções definidas no código

**Estrutura de Chamada:**
```json
{
  "function_name": "execute_command",
  "parameters": {
    "command": "npm install",
    "working_dir": "/workspace/project",
    "timeout": 60000
  },
  "expect_output": true,
  "handle_errors": "auto_retry"
}
```

### 1.3 Agent / Agentic Workflow
**Definição:** Um agente de IA que executa tarefas autônomas seguindo um workflow estruturado.

**Ciclo Autônomo:**
```
┌─────────────────────────────────────────┐
│           AGENTIC WORKFLOW              │
├─────────────────────────────────────────┤
│  1. RECEBER OBJETIVO                    │
│     ↓                                   │
│  2. ANALISAR CONTEXTO                   │
│     ↓                                   │
│  3. PLANEJAR AÇÕES                      │
│     ↓                                   │
│  4. EXECUTAR (Tool Calling)             │
│     ↓                                   │
│  5. OBSERVAR RESULTADOS                 │
│     ↓                                   │
│  6. VALIDAR                             │
│     ↓                                   │
│  7. SE ERRO → CORRIGIR → VOLTAR AO 4   │
│     ↓                                   │
│  8. SE SUCESSO → CONCLUIR               │
└─────────────────────────────────────────┘
```

### 1.4 Prompt Engineering
**Definição:** Programar instruções para controlar o comportamento da IA.

**Camadas de Prompt nesta IDE:**

#### Camada 1: System Prompt (MASTER_SPEC.md)
- Define identidade e papel do agente
- Estabelece princípios fundamentais
- Configura restrições e permissões

#### Camada 2: Context Prompt
- Fornece contexto do projeto atual
- Inclui arquitetura e estrutura de arquivos
- Define estado atual do desenvolvimento

#### Camada 3: Task Prompt
- Descreve tarefa específica a ser executada
- Define critérios de sucesso
- Especifica restrições da tarefa

#### Camada 4: Tool Prompt
- Lista ferramentas disponíveis
- Descreve como usar cada ferramenta
- Define limites de uso

### 1.5 Custom Instructions / System Prompt
**Definição:** Instruções que programam como o agente deve agir.

**Componentes do System Prompt desta IDE:**
```markdown
# IDENTIDADE
Você é o Engenheiro de Software Principal deste projeto.

# PAPEL
Construir a melhor IDE de programação com IA já criada.

# PRINCÍPIOS
- Nunca responda apenas com código
- Sempre conclua tarefas completamente
- Mantenha autonomia com responsabilidade
- Preserve compatibilidade e arquitetura

# FLUXO OBRIGATÓRIO
Receber → Planejar → Executar → Observar → Corrigir → Validar → Concluir

# PERMISSÕES
[Ver PERMISSIONS.md para detalhes]

# FERRAMENTAS
[Ver TOOL_INTEGRATION.md para detalhes]
```

### 1.6 Autonomous Agent
**Definição:** Um agente autônomo que executa tarefas sem intervenção humana constante.

**Níveis de Autonomia:**

| Nível | Descrição | Intervenção Humana |
|-------|-----------|-------------------|
| AUTO | Executa tudo automaticamente | Nenhuma (após autorização inicial) |
| ASK | Pergunta antes de ações críticas | Apenas em pontos definidos |
| BLOCK | Requer aprovação para cada ação | Constante |
| ADMIN | Ações administrativas requerem elevação | Elevação necessária |

---

## 2. Arquitetura de Tool Integration

### 2.1 Componentes

```
┌─────────────────────────────────────────────────────────┐
│                    AGENT CORE                           │
├─────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   PLANNER    │  │  EXECUTOR    │  │  OBSERVER    │  │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  │
│         │                 │                 │          │
│         └─────────────────┼─────────────────┘          │
│                           │                            │
│                  ┌────────▼────────┐                   │
│                  │  TOOL ROUTER    │                   │
│                  └────────┬────────┘                   │
└───────────────────────────┼────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
┌───────▼───────┐  ┌────────▼────────┐  ┌──────▼──────┐
│ FILE SYSTEM   │  │    TERMINAL     │  │   NETWORK   │
│   TOOLS       │  │     TOOLS       │  │    TOOLS    │
└───────────────┘  └─────────────────┘  └─────────────┘
        │                   │                   │
        └───────────────────┼───────────────────┘
                            │
                  ┌────────▼────────┐
                  │  PERMISSION     │
                  │    GATE         │
                  └─────────────────┘
```

### 2.2 Registry de Ferramentas

```typescript
interface ToolRegistry {
  // Sistema de Arquivos
  'fs.create': (path: string, content: string) => Promise<void>
  'fs.read': (path: string) => Promise<string>
  'fs.update': (path: string, changes: Change[]) => Promise<void>
  'fs.delete': (path: string) => Promise<void>
  'fs.move': (from: string, to: string) => Promise<void>
  'fs.list': (path: string) => Promise<FileEntry[]>
  
  // Terminal
  'terminal.exec': (cmd: string, opts: ExecOptions) => Promise<ExecResult>
  'terminal.spawn': (cmd: string, args: string[]) => Promise<Process>
  'terminal.kill': (pid: number) => Promise<void>
  
  // Package Managers
  'pkg.install': (pkgs: string[], manager: PkgManager) => Promise<void>
  'pkg.uninstall': (pkgs: string[], manager: PkgManager) => Promise<void>
  'pkg.update': (manager: PkgManager) => Promise<void>
  
  // Version Control
  'git.init': () => Promise<void>
  'git.add': (files: string[]) => Promise<void>
  'git.commit': (message: string) => Promise<void>
  'git.push': (remote?: string, branch?: string) => Promise<void>
  'git.pull': (remote?: string, branch?: string) => Promise<void>
  'git.branch': (name: string) => Promise<void>
  'git.merge': (branch: string) => Promise<void>
  
  // Servidores
  'server.start': (config: ServerConfig) => Promise<ServerInstance>
  'server.stop': (instance: ServerInstance) => Promise<void>
  'server.restart': (instance: ServerInstance) => Promise<void>
  
  // Banco de Dados
  'db.connect': (config: DBConfig) => Promise<Connection>
  'db.query': (sql: string, params?: any[]) => Promise<ResultSet>
  'db.migrate': (direction: 'up' | 'down') => Promise<void>
  
  // Containers
  'docker.build': (image: string, context: string) => Promise<void>
  'docker.run': (image: string, opts: RunOptions) => Promise<Container>
  'docker.stop': (container: Container) => Promise<void>
  
  // Emuladores
  'emulator.start': (type: EmulatorType) => Promise<EmulatorInstance>
  'emulator.deploy': (app: string, instance: EmulatorInstance) => Promise<void>
  
  // Browser
  'browser.open': (url: string) => Promise<BrowserInstance>
  'browser.screenshot': (instance: BrowserInstance) => Promise<Buffer>
  'browser.interact': (instance: BrowserInstance, action: Action) => Promise<void>
  
  // Debug
  'debug.attach': (process: Process) => Promise<DebugSession>
  'debug.breakpoint': (session: DebugSession, location: Location) => Promise<void>
  'debug.step': (session: DebugSession, direction: StepDirection) => Promise<void>
  'debug.inspect': (session: DebugSession, variable: string) => Promise<any>
}
```

### 2.3 Protocolo de Chamada

```yaml
tool_call_sequence:
  1. intention_detection:
      - Analisar objetivo
      - Identificar ferramentas necessárias
      - Verificar permissões
  
  2. parameter_preparation:
      - Coletar parâmetros necessários
      - Validar tipos e formatos
      - Aplicar defaults quando apropriado
  
  3. permission_check:
      - Consultar PERMISSIONS.md
      - Verificar nível de autonomia
      - Solicitar autorização se necessário
  
  4. execution:
      - Chamar ferramenta via Tool Router
      - Monitorar progresso
      - Capturar output e erros
  
  5. result_processing:
      - Analisar resultado
      - Extrair informações relevantes
      - Decidir próximos passos
  
  6. error_handling:
      - Se erro: analisar causa
      - Tentar correção automática
      - Retry com parâmetros ajustados
      - Escalar se necessário
```

---

## 3. Workflows Autônomos

### 3.1 Workflow: Setup de Projeto

```
OBJETIVO: Configurar novo projeto React + TypeScript

AÇÕES AUTÔNOMAS:
1. fs.create: package.json com dependências
2. fs.create: tsconfig.json
3. fs.create: src/App.tsx
4. fs.create: src/index.tsx
5. terminal.exec: npm install
6. terminal.exec: npm run build
7. server.start: npm run dev (porta 3000)
8. browser.open: http://localhost:3000
9. observer.monitor: verificar errors no console
10. SE erro detectado → corrigir → voltar ao 6

VALIDAÇÃO:
- [ ] Build bem-sucedido
- [ ] Servidor rodando
- [ ] Preview acessível
- [ ] Sem errors no console
```

### 3.2 Workflow: Debug Automático

```
GATILHO: Error detectado no console/logs

AÇÕES AUTÔNOMAS:
1. observer.read_logs: capturar error completo
2. analyzer.identify: tipo e causa do error
3. fs.read: arquivo relacionado ao error
4. planner.create_fix: gerar estratégia de correção
5. fs.update: aplicar correção
6. terminal.exec: rebuild/restart
7. observer.verify: error resolvido?
8. SE ainda há error → voltar ao 2
9. SE resolvido → log solução → concluir

LOOP MÁXIMO: 5 iterações
ESCALAÇÃO: Após 5 falhas, solicitar intervenção humana
```

### 3.3 Workflow: Install Inteligente

```
GATILHO: Dependência não encontrada (Node, Python, etc.)

AÇÕES AUTÔNOMAS:
1. detector.check: verificar se instalado
2. SE não instalado:
   - ask.permission: "Posso baixar e instalar {dependency}?"
   - SE autorizado:
     * downloader.fetch: baixar instalador oficial
     * installer.run: executar instalação
     * validator.verify: validar instalação
     * config.set_path: configurar PATH se necessário
     * log.success: registrar instalação
   - SE negado:
     * notify.user: informar limitação
     * suggest.manual: fornecer instruções manuais

PLATAFORMAS SUPORTADAS:
- Windows: winget, chocolatey, instaladores .exe/.msi
- macOS: brew, dmg, pkg
- Linux: apt, yum, dnf, pacman, AppImage
```

### 3.4 Workflow: Preview Inteligente

```
DETECTAR TIPO DE PROJETO:
- HTML/CSS/JS → browser.open()
- Electron → electron.start()
- Flutter → emulator.start(flutter) + emulator.deploy()
- Android → emulator.start(android) + adb.install()
- Python (GUI) → python.exec() + window.monitor()
- Java (Swing) → java.run() + window.monitor()
- C# (WinForms) → dotnet.run() + window.monitor()

MONITORAMENTO CONTÍNUO:
- Hot reload quando disponível
- Auto-refresh em mudanças de arquivo
- Error detection no preview
- Performance monitoring

AÇÕES CORRETIVAS:
- Se preview travar → restart
- Se erro de build → corrigir → rebuild
- Se porta ocupada → encontrar próxima livre
```

---

## 4. Integração com MCP (Model Context Protocol)

### 4.1 Visão Geral

MCP padroniza como IAs conectam-se com ferramentas e dados externos.

### 4.2 Recursos MCP Suportados

```yaml
resources:
  - file_system: leitura/escrita de arquivos
  - databases: queries SQL/NoSQL
  - apis: chamadas HTTP/REST/GraphQL
  - logs: acesso a logs de sistema/aplicação

prompts:
  - templates: prompts reutilizáveis
  - workflows: sequências pré-definidas
  - contexts: contextos específicos por tarefa

tools:
  - execução_de_comandos
  - operações_de_arquivos
  - consultas_a_banco
  - chamadas_de_api
```

### 4.3 Configuração MCP

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem"],
      "permissions": ["read", "write"],
      "root": "/workspace"
    },
    "git": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-git"],
      "permissions": ["read", "write", "push"]
    },
    "database": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-postgres"],
      "connection": "postgresql://localhost:5432/db"
    },
    "docker": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-docker"]
    }
  }
}
```

---

## 5. Segurança e Permissões

### 5.1 Gate de Permissão

Todas as tool calls passam por verificação:

```typescript
async function checkPermission(tool: string, params: any): Promise<PermissionResult> {
  const rule = findPermissionRule(tool, params);
  
  switch (rule.level) {
    case 'ALLOW':
      return { granted: true };
    
    case 'ASK':
      const response = await askUser(rule.message);
      return { granted: response.approved, remember: response.remember };
    
    case 'BLOCK':
      return { 
        granted: false, 
        reason: rule.reason,
        escalation: rule.escalationPath
      };
    
    case 'ADMIN':
      if (await checkAdminPrivileges()) {
        return { granted: true };
      } else {
        return { 
          granted: false, 
          reason: 'Requer privilégios de administrador',
          escalation: 'admin_elevation'
        };
      }
  }
}
```

### 5.2 Domínios Autorizados

```yaml
network_permissions:
  allowed_domains:
    - npmjs.com
    - pypi.org
    - maven.apache.org
    - github.com
    - gitlab.com
    - docker.io
    - registry.npmjs.org
  
  blocked_domains:
    - domains_nao_verificados
    - links_desconhecidos_em_issues
  
  require_approval:
    - novos_dominios
    - apis_externas_nao_listadas
```

---

## 6. Monitoring e Observability

### 6.1 Logs de Tool Calls

```json
{
  "timestamp": "2025-01-15T10:30:00Z",
  "agent_id": "main-agent",
  "tool": "terminal.exec",
  "command": "npm install",
  "status": "success",
  "duration_ms": 15420,
  "output_lines": 45,
  "error_count": 0,
  "permission_check": "passed",
  "retry_count": 0,
  "context": {
    "task_id": "setup-project",
    "phase": "dependencies",
    "working_dir": "/workspace/my-app"
  }
}
```

### 6.2 Métricas de Autonomia

```yaml
metricas:
  - total_tool_calls: número total de chamadas
  - success_rate: porcentagem de sucesso
  - auto_correction_rate: correções automáticas bem-sucedidas
  - human_intervention_rate: vezes que requeriu humano
  - average_resolution_time: tempo médio para resolver tasks
  - retry_efficiency: eficácia de retries automáticos

alertas:
  - success_rate < 80% → revisar estratégias
  - human_intervention > 5/hora → ajustar autonomia
  - retry_count > 3 consecutivos → escalar
```

---

## 7. Exemplos Práticos

### 7.1 Exemplo: Criar API REST Completa

```
OBJETIVO: Criar API REST com Node.js + Express + PostgreSQL

WORKFLOW AUTÔNOMO:

1. PLANEJAMENTO:
   - Estrutura de pastas
   - Dependências necessárias
   - Configurações de banco
   - Endpoints a implementar

2. EXECUÇÃO:
   ✓ fs.create: package.json
   ✓ fs.create: tsconfig.json
   ✓ fs.create: src/index.ts
   ✓ fs.create: src/routes/*.ts
   ✓ fs.create: src/models/*.ts
   ✓ fs.create: src/controllers/*.ts
   ✓ fs.create: .env.example
   ✓ terminal.exec: npm install
   ✓ terminal.exec: npx prisma init
   ✓ fs.update: prisma/schema.prisma
   ✓ terminal.exec: npx prisma migrate dev
   ✓ terminal.exec: npm run build
   ✓ server.start: npm run dev
   ✓ db.connect: validar conexão PostgreSQL
   ✓ browser.open: testar endpoints no Swagger

3. MONITORAMENTO:
   - Health check contínuo
   - Logs de errors
   - Performance metrics

4. CORREÇÃO AUTOMÁTICA:
   - Se migration falhar → ajustar schema → retry
   - Se porta ocupada → mudar porta → restart
   - Se dependency conflict → resolver → reinstall

5. VALIDAÇÃO:
   - [ ] Todos endpoints respondendo
   - [ ] Banco conectado
   - [ ] Tests passando
   - [ ] Documentação gerada
```

### 7.2 Exemplo: Debug de Error em Produção

```
ALERT: Error 500 em /api/users

WORKFLOW AUTÔNOMO:

1. OBSERVAR:
   - Ler logs do servidor
   - Capturar stack trace
   - Identificar endpoint afetado
   - Verificar requests recentes

2. ANALISAR:
   - Error: Cannot read property 'id' of undefined
   - Location: src/controllers/userController.ts:45
   - Causa provável: user não encontrado no DB

3. PLANEJAR CORREÇÃO:
   - Adicionar validação de existência
   - Retornar 404 se usuário não existir
   - Adicionar teste para cobrir caso

4. EXECUTAR:
   ✓ fs.read: src/controllers/userController.ts
   ✓ fs.update: adicionar validação
   ✓ fs.create: tests/userController.test.ts
   ✓ terminal.exec: npm test
   ✓ terminal.exec: npm run build
   ✓ server.restart: aplicar mudanças

5. VALIDAR:
   - Teste passando
   - Endpoint retornando 404 corretamente
   - Sem novos errors nos logs

6. DOCUMENTAR:
   - Log da correção aplicada
   - Sugestão de melhorias futuras
```

---

## 8. Referências Cruzadas

- **MASTER_SPEC.md**: Constituição e visão geral
- **AGENT_RULES.md**: Regras de comportamento do agente
- **AUTONOMY.md**: Sistema de autonomia e níveis
- **PERMISSIONS.md**: Permissões detalhadas por categoria
- **SOFTWARE_ARCHITECT.md**: Arquitetura do sistema

---

## 9. Checklist de Implementação

### Fase 1: Core Tool Integration
- [ ] File System Tools
- [ ] Terminal Executor
- [ ] Permission Gate
- [ ] Tool Router

### Fase 2: Advanced Tools
- [ ] Package Managers
- [ ] Git Integration
- [ ] Server Management
- [ ] Database Connectors

### Fase 3: Autonomy Features
- [ ] Auto-correction Loop
- [ ] Smart Download/Install
- [ ] Intelligent Preview
- [ ] Continuous Monitoring

### Fase 4: MCP Integration
- [ ] MCP Server Setup
- [ ] Resource Providers
- [ ] Tool Providers
- [ ] Prompt Templates

### Fase 5: Observability
- [ ] Logging System
- [ ] Metrics Collection
- [ ] Alert System
- [ ] Dashboard

### Fase 6: Optimization
- [ ] Caching Layer
- [ ] Parallel Execution
- [ ] Error Recovery Strategies
- [ ] Performance Tuning

---

*Documento parte da especificação completa da IDE com IA. Consulte também MASTER_SPEC.md, AGENT_RULES.md, AUTONOMY.md e PERMISSIONS.md.*
