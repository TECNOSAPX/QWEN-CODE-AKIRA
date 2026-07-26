import QwenCodeIDE from './src/index';

async function main() {
  console.log('🧪 Testando QWEN-CODE-AKIRA IDE\n');
  
  // Criar instância da IDE
  const ide = new QwenCodeIDE({
    projectRoot: process.cwd(),
    autoExecute: false,
    verbose: true
  });

  // Inicializar
  await ide.initialize();

  // Obter status
  const status = ide.getStatus();
  console.log('\n📊 STATUS DA IDE:');
  console.log(`Inicializada: ${status.initialized}`);
  console.log(`Arquivos indexados: ${status.filesIndexed}`);
  console.log(`Projeto: ${status.projectRoot}`);

  // Receber tarefa de exemplo
  console.log('\n\n📝 RECEBENDO TAREFA DE EXEMPLO...');
  await ide.receiveTask('Criar um arquivo de teste simples');

  // Executar tarefa
  console.log('\n⚡ EXECUTANDO TAREFA...');
  await ide.executeTask();

  console.log('\n✅ TESTE CONCLUÍDO!');
}

main().catch(console.error);
