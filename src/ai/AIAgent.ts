/**
 * AI Agent - Agente Principal de IA
 * Implementa o engenheiro de software autônomo conforme especificação
 */

import { ContextManager } from '../core/ContextManager';
import { PermissionSystem } from '../core/PermissionSystem';

export interface AIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
  timestamp?: Date;
}

export interface TaskPlan {
  id: string;
  objective: string;
  steps: TaskStep[];
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  createdAt: Date;
  completedAt?: Date;
}

export interface TaskStep {
  id: string;
  description: string;
  action: 'code' | 'terminal' | 'file' | 'test' | 'build' | 'review';
  status: 'pending' | 'completed' | 'failed';
  result?: string;
  error?: string;
}

export interface AgentConfig {
  model: string;
  temperature: number;
  maxTokens: number;
  autoExecute: boolean;
  verbose: boolean;
}

export class AIAgent {
  private contextManager: ContextManager;
  private permissionSystem: PermissionSystem;
  private config: AgentConfig;
  private conversationHistory: AIMessage[];
  private currentTask: TaskPlan | null;
  private isRunning: boolean;

  constructor(
    contextManager: ContextManager,
    permissionSystem: PermissionSystem,
    config?: Partial<AgentConfig>
  ) {
    this.contextManager = contextManager;
    this.permissionSystem = permissionSystem;
    this.config = {
      model: 'gpt-4',
      temperature: 0.7,
      maxTokens: 4096,
      autoExecute: false,
      verbose: true,
      ...config
    };
    this.conversationHistory = [];
    this.currentTask = null;
    this.isRunning = false;
  }

  /**
   * Inicializa o agente com sistema prompt
   */
  initialize(): void {
    const systemPrompt = `Você é um Engenheiro de Software Sênior especializado em desenvolvimento autônomo.

SUAS RESPONSABILIDADES:
1. Escrever código limpo, bem estruturado e testado
2. Seguir melhores práticas de arquitetura
3. Executar tarefas completas, não apenas gerar código isolado
4. Corrigir erros automaticamente quando detectados
5. Pedir permissão para ações de alto risco

FLUXO DE TRABALHO OBRIGATÓRIO:
1. Receber objetivo
2. Planejar abordagem
3. Executar passo a passo
4. Observar resultados
5. Corrigir se necessário
6. Validar entrega
7. Concluir tarefa

PRINCÍPIOS:
- Sempre entregar software funcionando
- Manter o usuário informado do progresso
- Ser proativo na resolução de problemas
- Documentar decisões importantes
- Testar antes de considerar concluído`;

    this.conversationHistory.push({
      role: 'system',
      content: systemPrompt,
      timestamp: new Date()
    });

    console.log('🤖 AI Agent inicializado e pronto para trabalhar');
  }

  /**
   * Recebe uma nova tarefa do usuário
   */
  async receiveTask(objective: string): Promise<TaskPlan> {
    console.log(`\n📋 NOVA TAREFA RECEBIDA`);
    console.log(`Objetivo: ${objective}`);

    // Adicionar ao histórico
    this.conversationHistory.push({
      role: 'user',
      content: objective,
      timestamp: new Date()
    });

    // Criar plano de tarefa
    const plan = await this.createPlan(objective);
    this.currentTask = plan;

    return plan;
  }

  /**
   * Cria um plano para atingir o objetivo
   */
  private async createPlan(objective: string): Promise<TaskPlan> {
    const planId = `task_${Date.now()}`;
    
    // Em implementação real, usaria IA para decompor o objetivo
    // Por enquanto, criamos um plano básico
    const steps: TaskStep[] = [
      {
        id: `${planId}_step_1`,
        description: 'Analisar contexto do projeto',
        action: 'code',
        status: 'pending'
      },
      {
        id: `${planId}_step_2`,
        description: 'Implementar solução',
        action: 'code',
        status: 'pending'
      },
      {
        id: `${planId}_step_3`,
        description: 'Testar e validar',
        action: 'test',
        status: 'pending'
      }
    ];

    const plan: TaskPlan = {
      id: planId,
      objective,
      steps,
      status: 'pending',
      createdAt: new Date()
    };

    console.log(`\n📝 PLANO CRIADO`);
    console.log(`ID: ${plan.id}`);
    console.log(`Passos: ${steps.length}`);

    return plan;
  }

  /**
   * Executa a tarefa atual
   */
  async executeTask(): Promise<void> {
    if (!this.currentTask) {
      throw new Error('Nenhuma tarefa ativa');
    }

    if (this.isRunning) {
      console.log('Tarefa já está em execução');
      return;
    }

    this.isRunning = true;
    this.currentTask.status = 'in_progress';

    console.log(`\n🚀 INICIANDO EXECUÇÃO`);

    try {
      for (const step of this.currentTask.steps) {
        if (step.status === 'completed') continue;

        console.log(`\n⚡ Executando: ${step.description}`);
        step.status = 'in_progress' as any;

        try {
          const result = await this.executeStep(step);
          step.status = 'completed';
          step.result = result;
          console.log(`✅ Concluído: ${step.description}`);
        } catch (error) {
          step.status = 'failed';
          step.error = error instanceof Error ? error.message : 'Erro desconhecido';
          console.error(`❌ Falha: ${step.description}`);
          console.error(step.error);

          // Tentar correção automática
          const corrected = await this.attemptCorrection(step);
          if (corrected) {
            console.log('🔄 Correção automática bem-sucedida');
            step.status = 'completed';
          } else {
            // Parar execução se falhar
            this.currentTask.status = 'failed';
            this.isRunning = false;
            return;
          }
        }
      }

      this.currentTask.status = 'completed';
      this.currentTask.completedAt = new Date();
      console.log(`\n🎉 TAREFA CONCLUÍDA COM SUCESSO`);
    } catch (error) {
      this.currentTask.status = 'failed';
      console.error(`\n💥 ERRO NA EXECUÇÃO DA TAREFA`);
    } finally {
      this.isRunning = false;
    }
  }

  /**
   * Executa um passo específico
   */
  private async executeStep(step: TaskStep): Promise<string> {
    switch (step.action) {
      case 'code':
        return await this.executeCodeAction(step);
      case 'terminal':
        return await this.executeTerminalAction(step);
      case 'file':
        return await this.executeFileAction(step);
      case 'test':
        return await this.executeTestAction(step);
      case 'build':
        return await this.executeBuildAction(step);
      case 'review':
        return await this.executeReviewAction(step);
      default:
        throw new Error(`Ação desconhecida: ${step.action}`);
    }
  }

  private async executeCodeAction(step: TaskStep): Promise<string> {
    // Simulação - em implementação real, geraria código via IA
    return 'Código gerado com sucesso';
  }

  private async executeTerminalAction(step: TaskStep): Promise<string> {
    // Verificar permissão antes de executar comandos
    const allowed = await this.permissionSystem.checkPermission('executeCommand');
    if (!allowed) {
      throw new Error('Permissão negada para executar comandos');
    }
    return 'Comando executado';
  }

  private async executeFileAction(step: TaskStep): Promise<string> {
    const allowed = await this.permissionSystem.checkPermission('fileCreate');
    if (!allowed) {
      throw new Error('Permissão negada para criar arquivos');
    }
    return 'Arquivo criado/modificado';
  }

  private async executeTestAction(step: TaskStep): Promise<string> {
    // Em implementação real, executaria testes
    return 'Testes passaram';
  }

  private async executeBuildAction(step: TaskStep): Promise<string> {
    // Em implementação real, executaria build
    return 'Build bem-sucedido';
  }

  private async executeReviewAction(step: TaskStep): Promise<string> {
    // Em implementação real, faria code review
    return 'Revisão concluída';
  }

  /**
   * Tenta corrigir automaticamente um erro
   */
  private async attemptCorrection(step: TaskStep): Promise<boolean> {
    if (!step.error) return false;

    console.log(`\n🔍 Analisando erro para correção automática...`);
    console.log(`Erro: ${step.error}`);

    // Em implementação real, usaria IA para analisar e corrigir
    // Por enquanto, retornamos false para indicar que precisa intervenção humana
    return false;
  }

  /**
   * Obtém o contexto formatado para envio à IA
   */
  private async buildContext(): Promise<string> {
    const projectContext = this.contextManager.getContext();
    const relevantFiles = this.contextManager.getRelevantFiles(10);

    let context = `CONTEXTO DO PROJETO:\n`;
    context += `Diretório: ${projectContext.rootPath}\n`;
    context += `Arquivos indexados: ${projectContext.files.size}\n\n`;

    context += `ARQUIVOS RELEVANTES:\n`;
    for (const file of relevantFiles) {
      context += `- ${file.path} (${file.language || 'unknown'})\n`;
    }

    return context;
  }

  /**
   * Adiciona mensagem ao histórico
   */
  addMessage(role: 'user' | 'assistant', content: string): void {
    this.conversationHistory.push({
      role,
      content,
      timestamp: new Date()
    });

    // Manter histórico limitado (últimas 50 mensagens)
    if (this.conversationHistory.length > 50) {
      this.conversationHistory.shift();
    }
  }

  /**
   * Obtém histórico da conversa
   */
  getHistory(): AIMessage[] {
    return [...this.conversationHistory];
  }

  /**
   * Cancela tarefa em execução
   */
  cancelTask(): void {
    if (this.currentTask && this.isRunning) {
      this.isRunning = false;
      this.currentTask.status = 'failed';
      console.log('⛔ Tarefa cancelada pelo usuário');
    }
  }

  /**
   * Obtém status da tarefa atual
   */
  getStatus(): { task: TaskPlan | null; isRunning: boolean } {
    return {
      task: this.currentTask,
      isRunning: this.isRunning
    };
  }
}

export default AIAgent;
