/**
 * Index - Ponto de entrada principal da IDE
 * Inicializa todos os componentes e inicia a aplicação
 */

import { ContextManager } from './core/ContextManager';
import { PermissionSystem } from './core/PermissionSystem';
import { AIAgent } from './ai/AIAgent';
import { FileSystemTools } from './tools/FileSystemTools';
import { TerminalExecutor } from './tools/TerminalExecutor';

export interface IDEConfig {
  projectRoot: string;
  autoExecute: boolean;
  verbose: boolean;
}

export class QwenCodeIDE {
  private contextManager: ContextManager;
  private permissionSystem: PermissionSystem;
  private aiAgent: AIAgent;
  private fileSystem: FileSystemTools;
  private terminal: TerminalExecutor;
  private config: IDEConfig;
  private isInitialized: boolean;

  constructor(config: IDEConfig) {
    this.config = config;
    this.isInitialized = false;

    // Inicializar componentes core
    this.contextManager = new ContextManager(config.projectRoot);
    this.permissionSystem = new PermissionSystem();

    // Inicializar ferramentas
    this.fileSystem = new FileSystemTools(this.permissionSystem, config.projectRoot);
    this.terminal = new TerminalExecutor(this.permissionSystem, config.projectRoot);

    // Inicializar agente de IA
    this.aiAgent = new AIAgent(
      this.contextManager,
      this.permissionSystem,
      {
        autoExecute: config.autoExecute,
        verbose: config.verbose
      }
    );
  }

  /**
   * Inicializa a IDE
   */
  async initialize(): Promise<void> {
    console.log('🚀 Inicializando QWEN-CODE-AKIRA IDE...\n');

    // Indexar projeto
    console.log('📂 Indexando projeto...');
    await this.contextManager.indexProject();

    // Inicializar agente de IA
    console.log('🤖 Inicializando agente de IA...');
    this.aiAgent.initialize();

    this.isInitialized = true;

    console.log('\n✅ IDE inicializada com sucesso!\n');
    console.log('═'.repeat(50));
    console.log('COMANDOS DISPONÍVEIS:');
    console.log('  - receiveTask(objective): Receber nova tarefa');
    console.log('  - executeTask(): Executar tarefa atual');
    console.log('  - cancelTask(): Cancelar tarefa em execução');
    console.log('  - getStatus(): Obter status atual');
    console.log('═'.repeat(50));
  }

  /**
   * Recebe uma nova tarefa
   */
  async receiveTask(objective: string): Promise<void> {
    if (!this.isInitialized) {
      throw new Error('IDE não inicializada. Chame initialize() primeiro.');
    }

    await this.aiAgent.receiveTask(objective);
  }

  /**
   * Executa a tarefa atual
   */
  async executeTask(): Promise<void> {
    if (!this.isInitialized) {
      throw new Error('IDE não inicializada');
    }

    await this.aiAgent.executeTask();
  }

  /**
   * Cancela tarefa em execução
   */
  cancelTask(): void {
    this.aiAgent.cancelTask();
  }

  /**
   * Obtém status da IDE
   */
  getStatus() {
    return {
      initialized: this.isInitialized,
      projectRoot: this.config.projectRoot,
      task: this.aiAgent.getStatus(),
      filesIndexed: this.contextManager.getContext().files.size
    };
  }

  /**
   * Ferramentas de arquivo (acesso direto)
   */
  getFileSystem(): FileSystemTools {
    return this.fileSystem;
  }

  /**
   * Terminal (acesso direto)
   */
  getTerminal(): TerminalExecutor {
    return this.terminal;
  }

  /**
   * Contexto do projeto
   */
  getContext() {
    return this.contextManager.getContext();
  }
}

// Exportações principais
export { ContextManager } from './core/ContextManager';
export { PermissionSystem, PermissionLevel } from './core/PermissionSystem';
export { AIAgent } from './ai/AIAgent';
export { FileSystemTools } from './tools/FileSystemTools';
export { TerminalExecutor } from './tools/TerminalExecutor';

// Default export
export default QwenCodeIDE;
