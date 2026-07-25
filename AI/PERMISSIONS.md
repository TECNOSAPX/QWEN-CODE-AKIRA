# PERMISSIONS.md - Sistema de Permissões

## Visão Geral

Este documento define a matriz completa de permissões do sistema, especificando quais ações o agente pode executar automaticamente, quais requerem confirmação e quais são bloqueadas.

## Categorias de Permissão

### Níveis de Acesso

```typescript
enum PermissionLevel {
  /** Executado automaticamente sem confirmação */
  AUTO = 'auto',
  
  /** Requer confirmação explícita do usuário */
  ASK = 'ask',
  
  /** Nunca permitido automaticamente */
  BLOCK = 'block',
  
  /** Requer privilégios de administrador + confirmação */
  ADMIN = 'admin'
}
```

## Matriz Completa de Permissões

### 1. Operações de Arquivo

| Operação | Escopo | Nível | Backup | Notas |
|----------|--------|-------|--------|-------|
| Criar arquivo | Dentro do projeto | AUTO | N/A | Apenas no workspace |
| Criar arquivo | Fora do projeto | BLOCK | N/A | Nunca permitido |
| Ler arquivo | Dentro do projeto | AUTO | N/A | |
| Ler arquivo | Fora do projeto | ASK | N/A | Mediante justificativa |
| Editar arquivo | Dentro do projeto | AUTO | Sim | Backup antes de editar |
| Editar arquivo | Fora do projeto | ASK | Sim | |
| Renomear arquivo | Dentro do projeto | AUTO | N/A | |
| Mover arquivo | Interno (projeto) | AUTO | N/A | |
| Mover arquivo | Externo (saída) | ASK | N/A | |
| Copiar arquivo | Interno | AUTO | N/A | |
| Copiar arquivo | Externo → Projeto | ASK | N/A | |
| Copiar arquivo | Projeto → Externo | ASK | N/A | |
| Deletar arquivo | Projeto (único) | AUTO | Trash | Move para trash |
| Deletar arquivo | Projeto (múltiplos) | ASK | Trash | >10 arquivos |
| Deletar arquivo | Permanentemente | ASK | Não | Shift+delete |
| Deletar pasta vazia | Projeto | AUTO | N/A | |
| Deletar pasta com conteúdo | Projeto | ASK | Trash | |
| Deletar .git | Qualquer | BLOCK | N/A | Nunca permitir |
| Deletar node_modules | Projeto | ASK | Trash | Pode ser pesado |

### 2. Package Managers

| Operação | Package Manager | Nível | Notas |
|----------|----------------|-------|-------|
| Install pacote | npm | AUTO | registry.npmjs.org apenas |
| Install pacote | yarn | AUTO | |
| Install pacote | pnpm | AUTO | |
| Install pacote | pip | AUTO | PyPI oficial apenas |
| Install pacote | poetry | AUTO | |
| Install pacote | cargo | AUTO | crates.io |
| Install pacote | go get | AUTO | modules.golang.org |
| Install pacote | maven | AUTO | Maven Central |
| Install pacote | gradle | AUTO | |
| Install pacote | nuget | AUTO | nuget.org |
| Install pacote | pub | AUTO | pub.dev |
| Install global | npm -g | ASK | Instalação global |
| Install global | pip --user | AUTO | User site-packages |
| Update pacotes | Qualquer | AUTO | Dentro do projeto |
| Update global | Qualquer | ASK | Pacotes globais |
| Uninstall pacote | Projeto | AUTO | Apenas dependências do projeto |
| Uninstall pacote | Global | ASK | |
| Audit security | Qualquer | AUTO | |
| Fix vulnerabilities | Projeto | AUTO | Auto-fix seguro |
| Fix vulnerabilities | Breaking changes | ASK | Pode quebrar compatibilidade |

### 3. Comandos de Terminal

| Categoria | Comandos | Nível | Notas |
|-----------|----------|-------|-------|
| **Build** | `npm run build`, `yarn build`, `cargo build`, `go build`, `mvn package` | AUTO | |
| **Test** | `npm test`, `pytest`, `cargo test`, `go test`, `mvn test` | AUTO | |
| **Dev Server** | `npm run dev`, `flask run`, `dotnet run`, `python manage.py runserver` | AUTO | |
| **Git** | `status`, `log`, `diff`, `add`, `commit`, `push`, `pull`, `fetch` | AUTO | |
| **Git Branch** | `branch`, `checkout`, `switch` | AUTO | |
| **Git Merge** | `merge` (fast-forward) | AUTO | |
| **Git Merge** | `merge` (com conflitos) | ASK | Pode precisar resolução |
| **Git Rebase** | `rebase` | ASK | Rewrites history |
| **Git Reset** | `reset --soft`, `reset --mixed` | ASK | |
| **Git Reset** | `reset --hard` | ASK | Perda de mudanças |
| **Git Push Force** | `push --force` | ASK | Perigoso em shared branches |
| **Docker Run** | `docker run` (efêmero) | AUTO | |
| **Docker Build** | `docker build`, `docker compose build` | AUTO | |
| **Docker Compose** | `docker compose up/down` | AUTO | |
| **Docker System** | `docker system prune` | ASK | Limpeza global |
| **File Ops** | `cp`, `mv`, `rm` (projeto) | AUTO | |
| **File Ops** | `rm -rf` | ASK | Destrutivo |
| **Directory** | `mkdir`, `rmdir`, `ls`, `cd` | AUTO | |
| **Search** | `find`, `grep`, `rg` | AUTO | |
| **Network** | `curl`, `wget` (download útil) | AUTO | Domínios seguros |
| **System Info** | `uname`, `whoami`, `pwd` | AUTO | |
| **Process** | `ps`, `top`, `kill` (próprios processos) | AUTO | |
| **Sudo** | Qualquer comando sudo | ADMIN | Requer senha |
| **System Install** | `apt-get install`, `brew install` | ASK | Software do sistema |
| **Services** | `systemctl`, `service` | ASK | Gerenciamento de serviços |

### 4. Acesso à Internet

| Tipo | Domínio/Service | Nível | Notas |
|------|-----------------|-------|-------|
| Package Registry | npmjs.org, pypi.org, etc. | AUTO | Registries oficiais |
| Code Repository | github.com, gitlab.com, bitbucket.org | AUTO | |
| CDN | unpkg.com, cdnjs.com, jsdelivr.net | AUTO | CDNs conhecidos |
| API Cloud | api.github.com, etc. | AUTO | APIs públicas |
| Documentation | mdn.io, react.dev, etc. | AUTO | Documentação oficial |
| Download Software | nodejs.org, python.org, etc. | ASK | Apenas após confirmação |
| Unknown Domain | Qualquer não listado | ASK | Primeira vez |
| File Upload | Qualquer serviço | ASK | Upload de dados |
| Authentication | OAuth flows | ASK | Autenticação externa |

#### Lista de Domínios Autorizados (Auto)

```javascript
const ALLOWED_DOMAINS = [
  // Package registries
  'registry.npmjs.org',
  'registry.yarnpkg.com',
  'pypi.org',
  'files.pythonhosted.org',
  'crates.io',
  'repo.maven.apache.org',
  'nuget.org',
  
  // Code repositories
  'github.com',
  'api.github.com',
  'gitlab.com',
  'bitbucket.org',
  
  // CDNs
  'unpkg.com',
  'cdnjs.cloudflare.com',
  'cdn.jsdelivr.net',
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  
  // Documentation
  'developer.mozilla.org',
  'react.dev',
  'vuejs.org',
  'angular.io',
  'nodejs.org',
  'docs.python.org',
  
  // Cloud providers (read-only)
  's3.amazonaws.com',
  'storage.googleapis.com',
  'raw.githubusercontent.com',
];
```

### 5. Acesso ao Sistema de Arquivos

#### Diretórios Permitidos (AUTO)

```
/workspace/**          # Workspace atual (projeto)
./                     # Diretório relativo ao projeto
../                    # Pai imediato se dentro do contexto
/tmp/ide-cache/**      # Cache da IDE
```

#### Diretórios Requerem Confirmação (ASK)

```
/home/user/projects/** # Outros projetos do usuário
/usr/local/**          # Instalações locais (Linux/Mac)
C:/Program Files/**    # Programas (Windows)
~/.config/**           # Configurações do usuário
~/.local/**            # Dados locais do usuário
```

#### Diretórios Bloqueados (BLOCK)

```
~/Documents/**         # Documentos pessoais
~/Downloads/**         # Downloads pessoais
~/Desktop/**           # Desktop
~/Pictures/**          # Imagens
~/Videos/**            # Vídeos
~/Music/**             # Música
~/.ssh/**              # Chaves SSH
~/.gnupg/**            # Chaves GPG
/etc/passwd            # Senhas do sistema (Linux)
/etc/shadow            # Shadow file (Linux)
C:/Users/*/AppData/**  # AppData (Windows)
/Library/Keychains/**  # Keychains (Mac)
```

### 6. Variáveis de Ambiente

| Operação | Escopo | Nível | Notas |
|----------|--------|-------|-------|
| Ler variável | Processo atual | AUTO | |
| Ler variável | Sistema | AUTO | Apenas leitura |
| Set variável | Processo atual | AUTO | Temporary para sessão |
| Set variável | Shell session | ASK | .bashrc, .zshrc |
| Set variável | Sistema | ADMIN | Requer restart |
| Ler .env file | Projeto | AUTO | |
| Escrever .env | Projeto | AUTO | |
| Ler .env | Outros projetos | BLOCK | |
| Modificar PATH | Sessão atual | ASK | |
| Modificar PATH | Sistema | ADMIN | |

### 7. Banco de Dados

| Operação | Tipo | Nível | Notas |
|----------|------|-------|-------|
| Connect | SQLite (file no projeto) | AUTO | |
| Connect | SQLite (qualquer path) | ASK | |
| Connect | PostgreSQL local | AUTO | localhost apenas |
| Connect | PostgreSQL remote | ASK | Credenciais necessárias |
| Connect | MySQL local | AUTO | |
| Connect | MySQL remote | ASK | |
| Connect | MongoDB local | AUTO | |
| Connect | MongoDB Atlas | ASK | |
| Create table | Qualquer | AUTO | |
| Drop table | Desenvolvimento | AUTO | |
| Drop table | Produção | ASK | |
| Delete data | Desenvolvimento | AUTO | |
| Delete data | Produção | ASK | |
| Schema migration | Up | AUTO | |
| Schema migration | Down | ASK | Rollback |
| Seed database | Desenvolvimento | AUTO | |
| Backup database | Qualquer | AUTO | |
| Restore database | Qualquer | ASK | Destrutivo potencial |

### 8. Docker e Containers

| Operação | Nível | Notas |
|----------|-------|-------|
| Pull image | AUTO | Docker Hub oficial |
| Pull image | ASK | Registries privados |
| Build image | AUTO | Dockerfile no projeto |
| Run container | AUTO | Efêmero, ports padrão |
| Run container | ASK | Ports privilegiados (<1024) |
| Run container | ASK | Volume mounts externos |
| Run container | ASK | privileged mode |
| Stop container | AUTO | Próprios containers |
| Stop container | ASK | Containers de sistema |
| Remove container | AUTO | Próprios containers |
| Remove image | AUTO | Images buildadas localmente |
| Remove image | ASK | Images baixadas |
| Docker Compose up | AUTO | |
| Docker Compose down | AUTO | |
| Docker Compose rm -v | ASK | Remove volumes |

### 9. Git e Version Control

| Operação | Nível | Notas |
|----------|-------|-------|
| Clone repositório | AUTO | Público ou autenticado |
| Clone repositório | ASK | Privado sem auth configurada |
| Init repositório | AUTO | |
| Status, log, diff | AUTO | |
| Add files | AUTO | |
| Commit | AUTO | Mensagem gerada por IA |
| Push | AUTO | Branch atual |
| Pull | AUTO | |
| Fetch | AUTO | |
| Branch create | AUTO | |
| Branch delete (local) | AUTO | Merged branches |
| Branch delete (local) | ASK | Unmerged branches |
| Branch delete (remote) | ASK | |
| Merge (fast-forward) | AUTO | |
| Merge (three-way) | ASK | Possíveis conflitos |
| Rebase | ASK | Rewrites history |
| Cherry-pick | ASK | |
| Stash push/pop | AUTO | |
| Stash drop | ASK | |
| Tag create | AUTO | |
| Tag delete | ASK | |
| Submodule add | ASK | |
| LFS operations | ASK | |

### 10. Processos e Servidores

| Operação | Nível | Notas |
|----------|-------|-------|
| Start dev server | AUTO | Ports >= 3000 |
| Start dev server | ASK | Ports < 3000 |
| Start production server | ASK | |
| Stop processo | AUTO | Próprios processos |
| Stop processo | ASK | Processos de sistema |
| Restart processo | AUTO | Próprios processos |
| Background process | AUTO | |
| Daemon service | ASK | |
| Cron job | ASK | |

### 11. Sistema Operacional

| Operação | Windows | Linux/Mac | Nível |
|----------|---------|-----------|-------|
| Install software | winget/choco | apt/brew | ASK |
| Update OS | Windows Update | apt upgrade | BLOCK |
| Modify Registry | regedit | N/A | BLOCK |
| Modify /etc | N/A | /etc/* | ASK |
| Firewall rules | netsh | iptables | ADMIN |
| Hosts file | C:\Windows\System32\drivers\etc\hosts | /etc/hosts | ADMIN |
| Services | services.msc | systemctl | ADMIN |
| Task Scheduler | taskschd.msc | cron | ASK |
| Launch at boot | N/A | systemd unit | ASK |

### 12. Credenciais e Secrets

| Operação | Nível | Notas |
|----------|-------|-------|
| Ler .env do projeto | AUTO | |
| Escrever .env do projeto | AUTO | |
| Ler ~/.aws/credentials | BLOCK | Nunca automático |
| Ler ~/.ssh/id_rsa | BLOCK | Nunca automático |
| Ler ~/.netrc | BLOCK | |
| Ler keychain | BLOCK | |
| Salvar credencial | ASK | Password manager |
| Gerar API key | ASK | External services |
| Refresh token | AUTO | Se já autenticado |
| OAuth flow | ASK | Redirect para browser |

### 13. Recursos de Hardware

| Recurso | Nível | Notas |
|---------|-------|-------|
| CPU usage | AUTO | Monitoramento apenas |
| Memory usage | AUTO | Monitoramento apenas |
| Disk usage | AUTO | Monitoramento apenas |
| Network usage | AUTO | Monitoramento apenas |
| GPU access | ASK | CUDA, Metal, etc. |
| Camera access | BLOCK | Nunca automático |
| Microphone access | BLOCK | Nunca automático |
| Location access | BLOCK | Nunca automático |
| USB devices | ASK | ADB, serial, etc. |
| Bluetooth | ASK | |

### 14. Plugins e Extensões

| Operação | Nível | Notas |
|----------|-------|-------|
| Instalar plugin | ASK | Da marketplace oficial |
| Instalar plugin | ASK | De URL externa |
| Ativar plugin | AUTO | Após instalação |
| Desativar plugin | AUTO | |
| Desinstalar plugin | AUTO | |
| Plugin update | AUTO | Minor/patch versions |
| Plugin update | ASK | Major versions |
| Plugin permissions | ASK | Novas permissões solicitadas |

## Fluxo de Verificação de Permissão

```typescript
async function checkPermission(
  action: Action,
  context: Context
): Promise<PermissionResult> {
  // 1. Identificar tipo de ação
  const actionType = identifyActionType(action);
  
  // 2. Consultar matriz de permissões
  const permissionLevel = PERMISSION_MATRIX[actionType];
  
  // 3. Verificar escopo
  const scopeCheck = verifyScope(action, context);
  if (!scopeCheck.allowed) {
    return { granted: false, reason: scopeCheck.reason };
  }
  
  // 4. Aplicar nível de permissão
  switch (permissionLevel) {
    case PermissionLevel.AUTO:
      return { granted: true };
      
    case PermissionLevel.ASK:
      return await requestUserConfirmation(action);
      
    case PermissionLevel.BLOCK:
      return { granted: false, reason: 'Operação bloqueada por política' };
      
    case PermissionLevel.ADMIN:
      const hasAdmin = await checkAdminPrivileges();
      if (!hasAdmin) {
        return { granted: false, reason: 'Requer privilégios de administrador' };
      }
      return await requestUserConfirmation(action, { requirePassword: true });
  }
}
```

## Registro de Auditoria

Todas as verificações de permissão devem ser logadas:

```typescript
interface PermissionLog {
  timestamp: Date;
  action: string;
  requestedLevel: PermissionLevel;
  result: 'granted' | 'denied' | 'cancelled';
  userConfirmed?: boolean;
  reason?: string;
  context: {
    filePath?: string;
    command?: string;
    domain?: string;
    // ... outro contexto relevante
  };
}
```

## Override de Permissões

O usuário pode configurar overrides:

```yaml
# permissions.override.yaml
permissions:
  overrides:
    - action: "file.delete"
      scope: "**/*.log"
      level: auto  # Sempre permitir deletar logs
      
    - action: "terminal.run"
      command: "npm run custom:*"
      level: auto  # Scripts npm customizados são seguros
      
    - action: "network.request"
      domain: "api.mycompany.com"
      level: auto  # API interna é segura
```

## Políticas Pré-definidas

### Política: Desenvolvimento (Padrão)

```yaml
profile: development
description: Balance entre autonomia e segurança para desenvolvimento diário

defaults:
  file_operations: auto
  package_install: auto
  terminal_commands: auto
  network_requests: ask_unknown
  system_changes: ask
  destructive_actions: ask
```

### Política: Sandbox Restrita

```yaml
profile: sandbox
description: Máxima segurança, mínimo de ações automáticas

defaults:
  file_operations: ask
  package_install: ask
  terminal_commands: ask
  network_requests: block
  system_changes: block
  destructive_actions: block
```

### Política: Confiança Total

```yaml
profile: trusted
description: Máxima autonomia para usuários experientes

defaults:
  file_operations: auto
  package_install: auto
  terminal_commands: auto
  network_requests: auto
  system_changes: ask
  destructive_actions: ask
  
warnings:
  - "Você está usando o perfil de confiança total."
  - "Revise regularmente o audit log."
```

---

*Esta matriz deve ser consultada antes de qualquer ação. Em caso de dúvida, sempre perguntar ao usuário.*
