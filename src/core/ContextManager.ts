/**
 * Core Engine - Gerenciador de Contexto do Projeto
 * Responsável por indexar arquivos, rastrear mudanças e manter o contexto para IA
 */

import * as fs from 'fs';
import * as path from 'path';

export interface FileInfo {
  name: string;
  path: string;
  size: number;
  modifiedAt: Date;
  type: 'file' | 'directory';
  language?: string;
}

export interface ChangeLog {
  timestamp: Date;
  filePath: string;
  action: 'created' | 'modified' | 'deleted' | 'moved';
  oldPath?: string;
}

export interface ProjectContext {
  rootPath: string;
  files: Map<string, FileInfo>;
  recentChanges: ChangeLog[];
  activeFiles: Set<string>;
}

export class ContextManager {
  private context: ProjectContext;
  private watchListeners: Map<string, ((change: ChangeLog) => void)[]>;

  constructor(rootPath: string) {
    this.context = {
      rootPath: path.resolve(rootPath),
      files: new Map(),
      recentChanges: [],
      activeFiles: new Set()
    };
    this.watchListeners = new Map();
  }

  /**
   * Indexa todos os arquivos do projeto
   */
  async indexProject(): Promise<void> {
    await this.scanDirectory(this.context.rootPath);
    console.log(`Projeto indexado: ${this.context.files.size} arquivos encontrados`);
  }

  private async scanDirectory(dirPath: string): Promise<void> {
    try {
      const entries = await fs.promises.readdir(dirPath, { withFileTypes: true });

      for (const entry of entries) {
        // Ignorar node_modules, .git, e outros diretórios ocultos
        if (entry.name === 'node_modules' || entry.name === '.git' || entry.name.startsWith('.')) {
          continue;
        }

        const fullPath = path.join(dirPath, entry.name);

        if (entry.isDirectory()) {
          await this.scanDirectory(fullPath);
        } else {
          const stats = await fs.promises.stat(fullPath);
          const fileInfo: FileInfo = {
            name: entry.name,
            path: fullPath,
            size: stats.size,
            modifiedAt: stats.mtime,
            type: 'file',
            language: this.detectLanguage(entry.name)
          };

          this.context.files.set(fullPath, fileInfo);
        }
      }
    } catch (error) {
      console.error(`Erro ao escanear diretório ${dirPath}:`, error);
    }
  }

  private detectLanguage(filename: string): string | undefined {
    const ext = path.extname(filename).toLowerCase();
    const languageMap: Record<string, string> = {
      '.ts': 'typescript',
      '.tsx': 'typescript-react',
      '.js': 'javascript',
      '.jsx': 'javascript-react',
      '.py': 'python',
      '.java': 'java',
      '.c': 'c',
      '.cpp': 'cpp',
      '.cs': 'csharp',
      '.go': 'go',
      '.rs': 'rust',
      '.rb': 'ruby',
      '.php': 'php',
      '.swift': 'swift',
      '.kt': 'kotlin',
      '.html': 'html',
      '.css': 'css',
      '.scss': 'scss',
      '.json': 'json',
      '.xml': 'xml',
      '.md': 'markdown',
      '.yaml': 'yaml',
      '.yml': 'yaml',
      '.sql': 'sql',
      '.sh': 'shell',
      '.dart': 'dart'
    };

    return languageMap[ext];
  }

  /**
   * Adiciona um arquivo ativo (sendo editado)
   */
  setActiveFile(filePath: string): void {
    this.context.activeFiles.add(filePath);
  }

  /**
   * Remove arquivo ativo
   */
  removeActiveFile(filePath: string): void {
    this.context.activeFiles.delete(filePath);
  }

  /**
   * Registra uma mudança no projeto
   */
  logChange(change: ChangeLog): void {
    this.context.recentChanges.push(change);
    
    // Manter apenas últimas 100 mudanças
    if (this.context.recentChanges.length > 100) {
      this.context.recentChanges.shift();
    }

    // Notificar listeners
    this.notifyChangeListeners(change);
  }

  /**
   * Subscreve para mudanças em arquivos
   */
  subscribeToChanges(pattern: string, callback: (change: ChangeLog) => void): () => void {
    if (!this.watchListeners.has(pattern)) {
      this.watchListeners.set(pattern, []);
    }
    this.watchListeners.get(pattern)!.push(callback);

    return () => {
      const listeners = this.watchListeners.get(pattern) || [];
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    };
  }

  private notifyChangeListeners(change: ChangeLog): void {
    for (const [pattern, listeners] of this.watchListeners.entries()) {
      if (change.filePath.includes(pattern)) {
        listeners.forEach(listener => listener(change));
      }
    }
  }

  /**
   * Obtém arquivos relevantes para contexto da IA
   */
  getRelevantFiles(limit: number = 20): FileInfo[] {
    // Priorizar arquivos ativos e recentemente modificados
    const relevantFiles: FileInfo[] = [];

    // Primeiro, arquivos ativos
    for (const activePath of this.context.activeFiles) {
      const file = this.context.files.get(activePath);
      if (file) {
        relevantFiles.push(file);
      }
    }

    // Depois, arquivos recentemente modificados
    const recentPaths = new Set(this.context.recentChanges.slice(-10).map(c => c.filePath));
    for (const recentPath of recentPaths) {
      const file = this.context.files.get(recentPath);
      if (file && !relevantFiles.find(f => f.path === recentPath)) {
        relevantFiles.push(file);
      }
    }

    // Completar com arquivos frequentes até o limite
    const remaining = limit - relevantFiles.length;
    if (remaining > 0) {
      const otherFiles = Array.from(this.context.files.values())
        .filter(f => !relevantFiles.find(r => r.path === f.path))
        .slice(0, remaining);
      relevantFiles.push(...otherFiles);
    }

    return relevantFiles.slice(0, limit);
  }

  /**
   * Obtém o contexto atual do projeto
   */
  getContext(): ProjectContext {
    return { ...this.context };
  }

  /**
   * Busca arquivos por padrão
   */
  searchFiles(pattern: string): FileInfo[] {
    const results: FileInfo[] = [];
    const regex = new RegExp(pattern, 'i');

    for (const file of this.context.files.values()) {
      if (regex.test(file.name) || regex.test(file.path)) {
        results.push(file);
      }
    }

    return results;
  }
}

export default ContextManager;
