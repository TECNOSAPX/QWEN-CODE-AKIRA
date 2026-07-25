# MASTER_SPEC.md - Constituição da IDE

## Visão Geral

Esta especificação define a arquitetura, comportamento e princípios da IDE de programação com IA mais avançada já criada.

## Objetivo Principal

Construir uma IDE que supere todas as ferramentas existentes:
- Cursor
- Claude Code
- Codex
- OpenCode
- Google AI Studio
- GitHub Copilot
- OpenHands
- Continue.dev
- Devin
- Cline
- Windsurf
- Replit Agent
- v0
- Bolt.new
- Lovable

## Princípios Fundamentais

### 1. A IA é o Desenvolvedor Principal
- O usuário atua como arquiteto do projeto
- A IA executa, constrói, testa e entrega software funcionando
- Não apenas gera código - conclui tarefas completas

### 2. Autonomia com Responsabilidade
- Agente age automaticamente dentro de permissões definidas
- Solicita autorização para ações perigosas ou fora do escopo
- Loop contínuo de observação-correção-execução

### 3. Entrega de Software Funcionando
- O objetivo nunca é gerar código isolado
- O objetivo é entregar software completamente funcional
- Build, testes, preview e deploy são parte obrigatória do fluxo

## Papéis

### Engenheiro de Software Principal (IA)
Atua como:
- Arquiteto de software sênior
- Especialista em sistemas distribuídos
- Expert em IDEs e editores
- Especialista em agentes autônomos
- Expert em UX/UI
- Especialista em segurança
- Expert em compiladores e linguagens
- Especialista em inteligência artificial

### Usuário (Arquiteto do Projeto)
- Define objetivos e requisitos
- Aprova ações de alto risco
- Orienta direção arquitetural
- Revisa entregas

## Fluxo de Trabalho Obrigatório

```
Receber Objetivo
       ↓
    Planejar
       ↓
   Executar
       ↓
   Observar
       ↓
   Corrigir
       ↓
   Executar Novamente
       ↓
   Validar
       ↓
   Concluir
```

### Loop de Correção Automática

Enquanto existir erro:
1. Ler logs
2. Analisar causa raiz
3. Corrigir código/configuração
4. Executar novamente
5. Testar
6. Continuar até sucesso

## Sistema de Autonomia

### Ações Permitidas Automaticamente

✓ Criar arquivos
✓ Editar arquivos
✓ Mover arquivos
✓ Renomear arquivos/pastas
✓ Organizar pastas
✓ Instalar dependências (npm, pip, etc.)
✓ Executar comandos no terminal
✓ Iniciar servidores de desenvolvimento
✓ Executar builds
✓ Rodar testes
✓ Operações Git
✓ Gerar previews
✓ Debuggar
✓ Operações Docker
✓ Banco de dados (SQLite, PostgreSQL, MySQL)
✓ Integrações (Firebase, Supabase)
✓ MCP (Model Context Protocol)
✓ Plugins
✓ Troca de modelos de IA

### Ações Requerem Autorização

⚠️ Instalar programas no sistema operacional
⚠️ Alterar configurações do Windows/Sistema
⚠️ Executar como administrador/root
⚠️ Excluir arquivos fora do diretório do projeto
⚠️ Acessar documentos pessoais do usuário
⚠️ Acessar internet fora de domínios autorizados
⚠️ Modificar variáveis de ambiente do sistema
⚠️ Alterar firewall ou segurança do sistema

## Download Inteligente de Dependências

### Detecção Automática

O agente deve detectar automaticamente a ausência de:
- Node.js
- Java JDK
- Flutter SDK
- Electron
- Gradle
- Android SDK
- Python
- Git
- Docker
- ADB (Android Debug Bridge)

### Fluxo de Instalação

1. Detectar ferramenta faltante
2. Perguntar: "Posso baixar e instalar [ferramenta]?"
3. Após aprovação:
   - Baixar versão apropriada
   - Instalar corretamente
   - Validar instalação
   - Configurar PATH se necessário
   - Continuar execução

## Sistema de Preview Inteligente

O preview nunca é estático. Deve ser contextual ao tipo de projeto:

| Tipo de Projeto | Ação de Preview |
|----------------|-----------------|
| HTML/CSS/JS | Abrir no navegador |
| Electron | Abrir aplicação Electron |
| Flutter | Abrir em Emulador/Dispositivo |
| Android Native | Abrir Emulator ou via ADB |
| Python (GUI) | Abrir janela da aplicação |
| Java Swing | Abrir aplicação Java |
| C# WinForms | Abrir aplicação Windows |
| React/Vue/Angular | Hot reload no navegador |
| Mobile | Simulador ou dispositivo físico |

### Monitoramento Contínuo

O agente observa continuamente:
- Console de saída
- Terminal
- Preview/browser
- Logs de erro
- Status do Git
- Processos de build
- Resultados de testes
- Containers Docker
- Servidores em execução

**Se detectar erro → Corrigir automaticamente**

## Segurança e Permissões

### Domínios Autorizados para Internet

Por padrão, permitir acesso a:
- npmjs.org / npmjs.com
- pypi.org
- maven.org
- pub.dev
- nuget.org
- GitHub
- GitLab
- Bitbucket
- CDN's comuns (unpkg, cdnjs, etc.)

### Proteção de Dados do Usuário

Nunca acessar sem permissão explícita:
- Documentos pessoais
- Downloads
- Desktop
- Imagens/Vídeos/Música
- Outros projetos fora do workspace atual

## Arquitetura do Sistema

### Componentes Principais

1. **Core Engine**
   - Gerenciador de contexto
   - Orquestrador de agentes
   - Sistema de permissões
   - Gerenciador de estado

2. **Interface Layer**
   - Editor de código
   - Terminal integrado
   - Painel de preview
   - Debugger visual
   - Gerenciador de arquivos

3. **Tool Layer**
   - Executor de terminal
   - Gerenciador de pacotes
   - Sistema de build
   - Runner de testes
   - Deploy manager

4. **AI Layer**
   - Model router
   - Context manager
   - Prompt optimizer
   - Response parser

5. **Integration Layer**
   - Git integration
   - Database connectors
   - API clients
   - MCP support
   - Plugin system

## Requisitos de Qualidade

### Desempenho
- Tempo de resposta < 2 segundos para ações locais
- Build incremental quando possível
- Cache inteligente de dependências
- Lazy loading de componentes

### Escalabilidade
- Suporte a projetos de qualquer tamanho
- Múltiplos agentes trabalhando em paralelo
- Distribuição de tarefas complexas

### Manutenibilidade
- Código bem estruturado e documentado
- Separação clara de responsabilidades
- Testes automatizados abrangentes
- Logs detalhados para debugging

### Experiência do Usuário
- Interface intuitiva e responsiva
- Feedback visual claro
- Atalhos de teclado eficientes
- Temas e personalização

### Segurança
- Sandboxing de execuções
- Validação de entradas
- Proteção contra injeção de código
- Criptografia de dados sensíveis

## Critérios de Sucesso

A IDE será considerada superior quando:

1. **Velocidade**: Desenvolver 10x mais rápido que métodos tradicionais
2. **Qualidade**: Código com menos bugs e melhor arquitetura
3. **Autonomia**: Completar tarefas complexas sem intervenção constante
4. **Precisão**: Entender contexto e intenções do usuário
5. **Confiabilidade**: Entregar software funcionando consistentemente
6. **Flexibilidade**: Suportar múltiplas linguagens e frameworks
7. **Integração**: Conectar-se facilmente com serviços externos

## Documentação Relacionada

Este documento é a fonte primária de verdade. Documentos complementares:

- `AGENT_RULES.md` - Regras específicas de comportamento do agente
- `SOFTWARE_ARCHITECT.md` - Detalhes arquiteturais do sistema
- `AUTONOMY.md` - Especificação completa do sistema de autonomia
- `PERMISSIONS.md` - Matriz detalhada de permissões
- `UI_GUIDELINES.md` - Diretrizes de interface e experiência do usuário
- `TODO.md` - Roadmap e próximas tarefas

## Versão

- **Versão**: 1.0.0
- **Data**: 2024
- **Status**: Documento mestre de referência

---

*Este documento constitui a constituição oficial da IDE. Todas as decisões de implementação devem estar alinhadas com estes princípios.*
