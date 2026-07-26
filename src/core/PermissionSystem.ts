/**
 * Sistema de Permissões - Controle de acesso a operações sensíveis
 * Implementa matriz de permissões conforme especificação MASTER_SPEC.md
 */

export enum PermissionLevel {
  AUTO = 'auto',           // Executa automaticamente
  ASK = 'ask',             // Pergunta antes de executar
  BLOCK = 'block',         // Nunca permite
  ADMIN = 'admin'          // Requer privilégios de admin
}

export interface PermissionMatrix {
  fileCreate: PermissionLevel;
  fileDelete: PermissionLevel;
  fileOutsideProject: PermissionLevel;
  systemInstall: PermissionLevel;
  networkAccess: PermissionLevel;
  environmentModify: PermissionLevel;
  executeCommand: PermissionLevel;
  installPackage: PermissionLevel;
  accessDatabase: PermissionLevel;
  dockerOperation: PermissionLevel;
  gitOperation: PermissionLevel;
}

export interface PermissionRequest {
  id: string;
  action: string;
  description: string;
  risk: 'low' | 'medium' | 'high' | 'critical';
  timestamp: Date;
}

export interface PermissionResponse {
  requestId: string;
  granted: boolean;
  remember?: boolean;
}

export class PermissionSystem {
  private matrix: PermissionMatrix;
  private pendingRequests: Map<string, PermissionRequest>;
  private rememberedDecisions: Map<string, boolean>;
  private auditLog: Array<{
    timestamp: Date;
    action: string;
    granted: boolean;
    details?: string;
  }>;

  constructor() {
    this.matrix = {
      fileCreate: PermissionLevel.AUTO,
      fileDelete: PermissionLevel.ASK,
      fileOutsideProject: PermissionLevel.BLOCK,
      systemInstall: PermissionLevel.ADMIN,
      networkAccess: PermissionLevel.AUTO,
      environmentModify: PermissionLevel.ASK,
      executeCommand: PermissionLevel.AUTO,
      installPackage: PermissionLevel.AUTO,
      accessDatabase: PermissionLevel.AUTO,
      dockerOperation: PermissionLevel.AUTO,
      gitOperation: PermissionLevel.AUTO
    };

    this.pendingRequests = new Map();
    this.rememberedDecisions = new Map();
    this.auditLog = [];
  }

  /**
   * Verifica se uma operação pode ser executada
   */
  async checkPermission(operation: keyof PermissionMatrix, details?: string): Promise<boolean> {
    const level = this.matrix[operation];

    // Verificar decisão lembrada
    const decisionKey = operation + (details ? `:${details}` : '');
    if (this.rememberedDecisions.has(decisionKey)) {
      const remembered = this.rememberedDecisions.get(decisionKey)!;
      this.logAudit(operation, remembered, 'Decisão lembrada');
      return remembered;
    }

    switch (level) {
      case PermissionLevel.AUTO:
        this.logAudit(operation, true, 'Permissão automática');
        return true;

      case PermissionLevel.BLOCK:
        this.logAudit(operation, false, 'Operação bloqueada por política');
        return false;

      case PermissionLevel.ASK:
        return await this.requestPermission(operation, details);

      case PermissionLevel.ADMIN:
        return await this.requestAdminPermission(operation, details);

      default:
        return false;
    }
  }

  /**
   * Solicita permissão ao usuário
   */
  private async requestPermission(operation: string, details?: string): Promise<boolean> {
    const requestId = this.generateRequestId();
    
    const request: PermissionRequest = {
      id: requestId,
      action: operation,
      description: details || `Executar ${operation}`,
      risk: this.assessRisk(operation),
      timestamp: new Date()
    };

    this.pendingRequests.set(requestId, request);

    console.log(`\n⚠️  PERMISSÃO NECESSÁRIA`);
    console.log(`Ação: ${operation}`);
    console.log(`Descrição: ${request.description}`);
    console.log(`Risco: ${request.risk.toUpperCase()}`);
    console.log(`ID da solicitação: ${requestId}`);
    console.log(`\nAguardando aprovação do usuário...`);

    // Em implementação real, isso abriria um dialog na UI
    // Por enquanto, simulamos com prompt ou retornamos false para segurança
    return false;
  }

  /**
   * Solicita permissão de administrador
   */
  private async requestAdminPermission(operation: string, details?: string): Promise<boolean> {
    console.log(`\n🔒 PERMISSÃO DE ADMINISTRADOR NECESSÁRIA`);
    console.log(`Ação: ${operation}`);
    console.log(`Detalhes: ${details || 'N/A'}`);
    console.log(`Esta operação requer privilégios elevados.`);

    this.logAudit(operation, false, 'Requer admin - não implementado');
    return false;
  }

  /**
   * Avalia o risco de uma operação
   */
  private assessRisk(operation: string): 'low' | 'medium' | 'high' | 'critical' {
    const highRiskOperations = ['fileDelete', 'systemInstall', 'environmentModify'];
    const criticalRiskOperations = ['fileOutsideProject'];

    if (criticalRiskOperations.includes(operation)) {
      return 'critical';
    }
    if (highRiskOperations.includes(operation)) {
      return 'high';
    }
    if (operation.includes('install') || operation.includes('execute')) {
      return 'medium';
    }
    return 'low';
  }

  /**
   * Responde a uma solicitação de permissão
   */
  respondToRequest(response: PermissionResponse): void {
    const request = this.pendingRequests.get(response.requestId);
    if (!request) {
      throw new Error(`Solicitação ${response.requestId} não encontrada`);
    }

    this.pendingRequests.delete(response.requestId);
    this.logAudit(request.action, response.granted, 'Resposta do usuário');

    if (response.remember) {
      const key = request.action;
      this.rememberedDecisions.set(key, response.granted);
    }
  }

  /**
   * Atualiza a matriz de permissões
   */
  updatePermission(operation: keyof PermissionMatrix, level: PermissionLevel): void {
    this.matrix[operation] = level;
    console.log(`Permissão atualizada: ${operation} = ${level}`);
  }

  /**
   * Obtém a matriz de permissões atual
   */
  getMatrix(): PermissionMatrix {
    return { ...this.matrix };
  }

  /**
   * Gera ID único para solicitação
   */
  private generateRequestId(): string {
    return `perm_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Registra auditoria de permissão
   */
  private logAudit(action: string, granted: boolean, details?: string): void {
    this.auditLog.push({
      timestamp: new Date(),
      action,
      granted,
      details
    });

    // Manter apenas últimas 1000 entradas
    if (this.auditLog.length > 1000) {
      this.auditLog.shift();
    }
  }

  /**
   * Obtém log de auditoria
   */
  getAuditLog(limit: number = 100): Array<typeof this.auditLog[0]> {
    return this.auditLog.slice(-limit);
  }

  /**
   * Domínios autorizados para acesso à internet
   */
  private allowedDomains: Set<string> = new Set([
    'npmjs.org',
    'npmjs.com',
    'pypi.org',
    'maven.org',
    'pub.dev',
    'nuget.org',
    'github.com',
    'gitlab.com',
    'bitbucket.org',
    'unpkg.com',
    'cdnjs.cloudflare.com'
  ]);

  /**
   * Verifica se domínio é permitido para acesso
   */
  isDomainAllowed(url: string): boolean {
    try {
      const urlObj = new URL(url);
      const domain = urlObj.hostname.replace('www.', '');
      return this.allowedDomains.has(domain);
    } catch {
      return false;
    }
  }

  /**
   * Adiciona domínio à lista de permitidos
   */
  allowDomain(domain: string): void {
    this.allowedDomains.add(domain.replace('www.', ''));
  }
}

export default PermissionSystem;
