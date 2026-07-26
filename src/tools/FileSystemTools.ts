/**
 * FileSystem Tools - Ferramentas de manipulação de arquivos
 * Implementa operações seguras de arquivo conforme especificação
 */

import * as fs from 'fs';
import * as path from 'path';
import { PermissionSystem } from '../core/PermissionSystem';

export interface FileEntry {
  name: string;
  path: string;
  type: 'file' | 'directory';
  size?: number;
  modifiedAt?: Date;
}

export class FileSystemTools {
  private permissionSystem: PermissionSystem;
  private projectRoot: string;

  constructor(permissionSystem: PermissionSystem, projectRoot: string) {
    this.permissionSystem = permissionSystem;
    this.projectRoot = path.resolve(projectRoot);
  }

  /**
   * Verifica se caminho está dentro do projeto
   */
  private isWithinProject(filePath: string): boolean {
    const resolved = path.resolve(filePath);
    return resolved.startsWith(this.projectRoot);
  }

  /**
   * Lê conteúdo de um arquivo
   */
  async readFile(filePath: string): Promise<string> {
    const resolvedPath = path.resolve(filePath);
    
    if (!this.isWithinProject(resolvedPath)) {
      throw new Error(`Acesso negado: arquivo fora do diretório do projeto`);
    }

    try {
      const content = await fs.promises.readFile(resolvedPath, 'utf-8');
      console.log(`📄 Arquivo lido: ${resolvedPath}`);
      return content;
    } catch (error) {
      console.error(`Erro ao ler arquivo ${resolvedPath}:`, error);
      throw error;
    }
  }

  /**
   * Escreve conteúdo em um arquivo
   */
  async writeFile(filePath: string, content: string): Promise<void> {
    const resolvedPath = path.resolve(filePath);
    
    if (!this.isWithinProject(resolvedPath)) {
      throw new Error(`Acesso negado: escrita fora do diretório do projeto`);
    }

    // Verificar permissão
    const exists = await fs.promises.access(resolvedPath).then(() => true).catch(() => false);
    const permission = exists ? 'fileDelete' : 'fileCreate';
    
    const allowed = await this.permissionSystem.checkPermission(
      permission,
      `Criar/editar arquivo: ${filePath}`
    );

    if (!allowed) {
      throw new Error('Permissão negada para escrever neste arquivo');
    }

    try {
      // Garantir que diretório existe
      const dir = path.dirname(resolvedPath);
      await fs.promises.mkdir(dir, { recursive: true });

      // Escrever arquivo
      await fs.promises.writeFile(resolvedPath, content, 'utf-8');
      console.log(`✏️ Arquivo escrito: ${resolvedPath}`);
    } catch (error) {
      console.error(`Erro ao escrever arquivo ${resolvedPath}:`, error);
      throw error;
    }
  }

  /**
   * Deleta um arquivo
   */
  async deleteFile(filePath: string): Promise<void> {
    const resolvedPath = path.resolve(filePath);
    
    if (!this.isWithinProject(resolvedPath)) {
      throw new Error(`Acesso negado: arquivo fora do diretório do projeto`);
    }

    const allowed = await this.permissionSystem.checkPermission(
      'fileDelete',
      `Deletar arquivo: ${filePath}`
    );

    if (!allowed) {
      throw new Error('Permissão negada para deletar arquivo');
    }

    try {
      await fs.promises.unlink(resolvedPath);
      console.log(`🗑️ Arquivo deletado: ${resolvedPath}`);
    } catch (error) {
      console.error(`Erro ao deletar arquivo ${resolvedPath}:`, error);
      throw error;
    }
  }

  /**
   * Move um arquivo
   */
  async moveFile(fromPath: string, toPath: string): Promise<void> {
    const resolvedFrom = path.resolve(fromPath);
    const resolvedTo = path.resolve(toPath);
    
    if (!this.isWithinProject(resolvedFrom) || !this.isWithinProject(resolvedTo)) {
      throw new Error(`Acesso negado: operação fora do diretório do projeto`);
    }

    const allowed = await this.permissionSystem.checkPermission(
      'fileCreate',
      `Mover arquivo de ${fromPath} para ${toPath}`
    );

    if (!allowed) {
      throw new Error('Permissão negada para mover arquivo');
    }

    try {
      // Garantir que diretório de destino existe
      const dir = path.dirname(resolvedTo);
      await fs.promises.mkdir(dir, { recursive: true });

      await fs.promises.rename(resolvedFrom, resolvedTo);
      console.log(`📦 Arquivo movido: ${fromPath} → ${toPath}`);
    } catch (error) {
      console.error(`Erro ao mover arquivo:`, error);
      throw error;
    }
  }

  /**
   * Cria um diretório
   */
  async createDirectory(dirPath: string): Promise<void> {
    const resolvedPath = path.resolve(dirPath);
    
    if (!this.isWithinProject(resolvedPath)) {
      throw new Error(`Acesso negado: diretório fora do projeto`);
    }

    const allowed = await this.permissionSystem.checkPermission(
      'fileCreate',
      `Criar diretório: ${dirPath}`
    );

    if (!allowed) {
      throw new Error('Permissão negada para criar diretório');
    }

    try {
      await fs.promises.mkdir(resolvedPath, { recursive: true });
      console.log(`📁 Diretório criado: ${resolvedPath}`);
    } catch (error) {
      console.error(`Erro ao criar diretório ${resolvedPath}:`, error);
      throw error;
    }
  }

  /**
   * Lista conteúdo de um diretório
   */
  async listDirectory(dirPath: string): Promise<FileEntry[]> {
    const resolvedPath = path.resolve(dirPath);
    
    if (!this.isWithinProject(resolvedPath)) {
      throw new Error(`Acesso negado: diretório fora do projeto`);
    }

    try {
      const entries = await fs.promises.readdir(resolvedPath, { withFileTypes: true });
      const result: FileEntry[] = [];

      for (const entry of entries) {
        const fullPath = path.join(resolvedPath, entry.name);
        
        let size: number | undefined;
        let modifiedAt: Date | undefined;

        if (entry.isFile()) {
          const stats = await fs.promises.stat(fullPath);
          size = stats.size;
          modifiedAt = stats.mtime;
        }

        result.push({
          name: entry.name,
          path: fullPath,
          type: entry.isDirectory() ? 'directory' : 'file',
          size,
          modifiedAt
        });
      }

      return result;
    } catch (error) {
      console.error(`Erro ao listar diretório ${resolvedPath}:`, error);
      throw error;
    }
  }

  /**
   * Busca arquivos por padrão
   */
  async searchFiles(pattern: string, baseDir?: string): Promise<FileEntry[]> {
    const searchDir = baseDir ? path.resolve(baseDir) : this.projectRoot;
    const results: FileEntry[] = [];
    const regex = new RegExp(pattern, 'i');

    await this.searchRecursive(searchDir, regex, results);

    console.log(`🔍 Busca completada: ${results.length} arquivos encontrados`);
    return results;
  }

  private async searchRecursive(
    dir: string,
    regex: RegExp,
    results: FileEntry[]
  ): Promise<void> {
    try {
      const entries = await fs.promises.readdir(dir, { withFileTypes: true });

      for (const entry of entries) {
        // Ignorar node_modules, .git, e ocultos
        if (entry.name === 'node_modules' || 
            entry.name === '.git' || 
            entry.name.startsWith('.')) {
          continue;
        }

        const fullPath = path.join(dir, entry.name);

        if (entry.isDirectory()) {
          await this.searchRecursive(fullPath, regex, results);
        } else if (entry.isFile()) {
          if (regex.test(entry.name) || regex.test(fullPath)) {
            const stats = await fs.promises.stat(fullPath);
            results.push({
              name: entry.name,
              path: fullPath,
              type: 'file',
              size: stats.size,
              modifiedAt: stats.mtime
            });
          }
        }
      }
    } catch (error) {
      // Ignorar erros de permissão durante busca
    }
  }

  /**
   * Verifica se arquivo existe
   */
  async fileExists(filePath: string): Promise<boolean> {
    const resolvedPath = path.resolve(filePath);
    try {
      await fs.promises.access(resolvedPath);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Obtém informações de um arquivo
   */
  async getFileInfo(filePath: string): Promise<Omit<FileEntry, 'name' | 'path'>> {
    const resolvedPath = path.resolve(filePath);
    
    if (!this.isWithinProject(resolvedPath)) {
      throw new Error(`Acesso negado: arquivo fora do projeto`);
    }

    try {
      const stats = await fs.promises.stat(resolvedPath);
      return {
        type: stats.isDirectory() ? 'directory' : 'file',
        size: stats.size,
        modifiedAt: stats.mtime
      };
    } catch (error) {
      console.error(`Erro ao obter informações do arquivo ${resolvedPath}:`, error);
      throw error;
    }
  }

  /**
   * Copia um arquivo
   */
  async copyFile(fromPath: string, toPath: string): Promise<void> {
    const resolvedFrom = path.resolve(fromPath);
    const resolvedTo = path.resolve(toPath);
    
    if (!this.isWithinProject(resolvedFrom) || !this.isWithinProject(resolvedTo)) {
      throw new Error(`Acesso negado: operação fora do diretório do projeto`);
    }

    const allowed = await this.permissionSystem.checkPermission(
      'fileCreate',
      `Copiar arquivo para ${toPath}`
    );

    if (!allowed) {
      throw new Error('Permissão negada para copiar arquivo');
    }

    try {
      // Garantir que diretório de destino existe
      const dir = path.dirname(resolvedTo);
      await fs.promises.mkdir(dir, { recursive: true });

      await fs.promises.copyFile(resolvedFrom, resolvedTo);
      console.log(`📋 Arquivo copiado: ${fromPath} → ${toPath}`);
    } catch (error) {
      console.error(`Erro ao copiar arquivo:`, error);
      throw error;
    }
  }
}

export default FileSystemTools;
