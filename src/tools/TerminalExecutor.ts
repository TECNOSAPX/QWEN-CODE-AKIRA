/**
 * Terminal Executor - Execução segura de comandos
 * Implementa terminal integrado conforme especificação
 */

import { spawn, SpawnOptions, ChildProcess } from 'child_process';
import { PermissionSystem } from '../core/PermissionSystem';

export interface TerminalOutput {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  command: string;
  duration: number;
}

export interface TerminalSession {
  id: string;
  cwd: string;
  shell: string;
  childProcess?: ChildProcess;
  output: string[];
  isRunning: boolean;
}

export class TerminalExecutor {
  private permissionSystem: PermissionSystem;
  private workingDirectory: string;
  private sessions: Map<string, TerminalSession>;

  constructor(permissionSystem: PermissionSystem, workingDirectory: string) {
    this.permissionSystem = permissionSystem;
    this.workingDirectory = workingDirectory;
    this.sessions = new Map();
  }

  /**
   * Executa um comando e retorna o resultado
   */
  async execute(command: string, options?: {
    cwd?: string;
    timeout?: number;
    env?: Record<string, string>;
  }): Promise<TerminalOutput> {
    // Verificar permissão
    const allowed = await this.permissionSystem.checkPermission(
      'executeCommand',
      `Executar: ${command}`
    );

    if (!allowed) {
      throw new Error('Permissão negada para executar comandos');
    }

    const startTime = Date.now();
    const cwd = options?.cwd || this.workingDirectory;

    return new Promise((resolve, reject) => {
      const [cmd, ...args] = command.split(' ');
      
      const spawnOptions: SpawnOptions = {
        cwd,
        shell: true,
        env: { ...process.env, ...options?.env }
      };

      const child = spawn(cmd, args, spawnOptions);
      let stdout = '';
      let stderr = '';

      child.stdout?.on('data', (data: Buffer) => {
        stdout += data.toString();
      });

      child.stderr?.on('data', (data: Buffer) => {
        stderr += data.toString();
      });

      child.on('close', (code: number | null) => {
        const duration = Date.now() - startTime;
        resolve({
          stdout,
          stderr,
          exitCode: code,
          command,
          duration
        });
      });

      child.on('error', (error: Error) => {
        reject(error);
      });

      // Timeout opcional
      if (options?.timeout) {
        setTimeout(() => {
          child.kill();
          reject(new Error(`Comando excedeu timeout de ${options.timeout}ms`));
        }, options.timeout);
      }
    });
  }

  /**
   * Cria uma sessão de terminal interativo
   */
  createSession(sessionId: string, shell: string = process.platform === 'win32' ? 'powershell.exe' : 'bash'): TerminalSession {
    const session: TerminalSession = {
      id: sessionId,
      cwd: this.workingDirectory,
      shell,
      output: [],
      isRunning: false
    };

    this.sessions.set(sessionId, session);
    console.log(`🖥️ Sessão de terminal criada: ${sessionId}`);
    
    return session;
  }

  /**
   * Inicia processo em uma sessão
   */
  async startInSession(sessionId: string, command: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Sessão ${sessionId} não encontrada`);
    }

    if (session.isRunning) {
      throw new Error('Sessão já está executando um processo');
    }

    const allowed = await this.permissionSystem.checkPermission(
      'executeCommand',
      `Executar na sessão ${sessionId}: ${command}`
    );

    if (!allowed) {
      throw new Error('Permissão negada para executar comandos');
    }

    return new Promise((resolve, reject) => {
      const [cmd, ...args] = command.split(' ');
      
      const child = spawn(cmd, args, {
        cwd: session.cwd,
        shell: true,
        env: process.env
      });

      session.childProcess = child;
      session.isRunning = true;

      child.stdout?.on('data', (data: Buffer) => {
        const output = data.toString();
        session.output.push(output);
        console.log(`[${sessionId}] ${output.trim()}`);
      });

      child.stderr?.on('data', (data: Buffer) => {
        const output = data.toString();
        session.output.push(output);
        console.error(`[${sessionId}] ${output.trim()}`);
      });

      child.on('close', (code: number | null) => {
        session.isRunning = false;
        session.childProcess = undefined;
        session.output.push(`\n[Processo finalizado com código ${code}]`);
        resolve();
      });

      child.on('error', (error: Error) => {
        session.isRunning = false;
        session.childProcess = undefined;
        reject(error);
      });
    });
  }

  /**
   * Envia input para uma sessão
   */
  sendInput(sessionId: string, input: string): void {
    const session = this.sessions.get(sessionId);
    if (!session || !session.childProcess) {
      throw new Error(`Sessão ${sessionId} não está ativa`);
    }

    session.childProcess.stdin?.write(input + '\n');
  }

  /**
   * Mata o processo de uma sessão
   */
  killSession(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Sessão ${sessionId} não encontrada`);
    }

    if (session.childProcess) {
      session.childProcess.kill();
      session.isRunning = false;
      session.childProcess = undefined;
      session.output.push('[Processo interrompido pelo usuário]');
      console.log(`⛔ Sessão ${sessionId} interrompida`);
    }
  }

  /**
   * Obtém output de uma sessão
   */
  getSessionOutput(sessionId: string, lines?: number): string[] {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Sessão ${sessionId} não encontrada`);
    }

    if (lines) {
      return session.output.slice(-lines);
    }
    return session.output;
  }

  /**
   * Muda diretório de trabalho de uma sessão
   */
  changeDirectory(sessionId: string, dirPath: string): void {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Sessão ${sessionId} não encontrada`);
    }

    const newPath = dirPath.startsWith('/') ? dirPath : `${session.cwd}/${dirPath}`;
    session.cwd = newPath;
    console.log(`📁 Sessão ${sessionId} mudou para: ${newPath}`);
  }

  /**
   * Lista sessões ativas
   */
  listSessions(): TerminalSession[] {
    return Array.from(this.sessions.values());
  }

  /**
   * Remove uma sessão
   */
  removeSession(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (session && session.isRunning) {
      this.killSession(sessionId);
    }
    this.sessions.delete(sessionId);
    console.log(`🗑️ Sessão ${sessionId} removida`);
  }

  /**
   * Comandos comuns pré-configurados
   */
  async runNpmInstall(cwd?: string): Promise<TerminalOutput> {
    return this.execute('npm install', { cwd });
  }

  async runNpmScript(script: string, cwd?: string): Promise<TerminalOutput> {
    return this.execute(`npm run ${script}`, { cwd });
  }

  async runPythonScript(scriptPath: string, args?: string[]): Promise<TerminalOutput> {
    const command = `python ${scriptPath} ${args?.join(' ') || ''}`;
    return this.execute(command);
  }

  async runGitCommand(command: string): Promise<TerminalOutput> {
    const allowed = await this.permissionSystem.checkPermission(
      'gitOperation',
      `Git: ${command}`
    );

    if (!allowed) {
      throw new Error('Permissão negada para operações Git');
    }

    return this.execute(`git ${command}`);
  }

  async runDockerCommand(command: string): Promise<TerminalOutput> {
    const allowed = await this.permissionSystem.checkPermission(
      'dockerOperation',
      `Docker: ${command}`
    );

    if (!allowed) {
      throw new Error('Permissão negada para operações Docker');
    }

    return this.execute(`docker ${command}`);
  }
}

export default TerminalExecutor;
