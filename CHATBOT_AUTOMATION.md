# 🤖 Scripts de Automação para Teste do Chatbot

Este arquivo contém scripts para automatizar testes do HotelBot e validar sua performance.

## 🧪 Script de Teste Automatizado

### 1. Classe de Teste Principal

```typescript
// test-automation/chatbot-tester.ts
import { GeminiChatService } from '../src/app/services/gemini-chat.service';

interface TestCase {
  id: string;
  input: string;
  expectedIntent: string;
  expectedKeywords: string[];
  context?: string;
  description: string;
}

interface TestResult {
  testId: string;
  passed: boolean;
  response: string;
  executionTime: number;
  issues: string[];
}

export class ChatbotTester {
  private geminiService: GeminiChatService;
  private testResults: TestResult[] = [];

  constructor() {
    this.geminiService = new GeminiChatService();
  }

  async runAllTests(): Promise<TestResult[]> {
    console.log('🚀 Iniciando testes automatizados do HotelBot...');
    
    const testSuites = [
      this.getCheckinTests(),
      this.getPaymentTests(),
      this.getTechnicalTests(),
      this.getTrainingTests(),
      this.getEmergencyTests()
    ];

    for (const suite of testSuites) {
      console.log(`📋 Executando suite: ${suite.name}`);
      await this.runTestSuite(suite);
    }

    this.generateReport();
    return this.testResults;
  }

  private async runTestSuite(suite: { name: string; tests: TestCase[] }) {
    for (const test of suite.tests) {
      console.log(`  ⚡ Teste: ${test.id}`);
      await this.runSingleTest(test);
    }
  }

  private async runSingleTest(test: TestCase): Promise<void> {
    const startTime = performance.now();
    const issues: string[] = [];
    
    try {
      // Enviar mensagem para o chatbot
      const response = await this.geminiService.sendMessage(test.input);
      const executionTime = performance.now() - startTime;

      // Validar resposta
      const validation = this.validateResponse(response, test);
      
      const result: TestResult = {
        testId: test.id,
        passed: validation.passed,
        response: response,
        executionTime: executionTime,
        issues: validation.issues
      };

      this.testResults.push(result);

      // Log do resultado
      const status = result.passed ? '✅' : '❌';
      console.log(`    ${status} ${test.id}: ${executionTime.toFixed(2)}ms`);
      
      if (result.issues.length > 0) {
        result.issues.forEach(issue => console.log(`      ⚠️ ${issue}`));
      }

    } catch (error) {
      console.log(`    ❌ ${test.id}: ERRO - ${error.message}`);
      this.testResults.push({
        testId: test.id,
        passed: false,
        response: '',
        executionTime: performance.now() - startTime,
        issues: [`Erro de execução: ${error.message}`]
      });
    }
  }

  private validateResponse(response: string, test: TestCase): { passed: boolean; issues: string[] } {
    const issues: string[] = [];
    let passed = true;

    // Validar se contém palavras-chave esperadas
    const missingKeywords = test.expectedKeywords.filter(keyword => 
      !response.toLowerCase().includes(keyword.toLowerCase())
    );
    
    if (missingKeywords.length > 0) {
      issues.push(`Palavras-chave ausentes: ${missingKeywords.join(', ')}`);
      passed = false;
    }

    // Validar tamanho da resposta
    if (response.length < 50) {
      issues.push('Resposta muito curta');
      passed = false;
    }

    if (response.length > 2000) {
      issues.push('Resposta muito longa');
    }

    // Validar tom profissional (sem palavrões, etc.)
    const inappropriateWords = ['droga', 'burro', 'idiota'];
    const foundInappropriate = inappropriateWords.filter(word => 
      response.toLowerCase().includes(word)
    );
    
    if (foundInappropriate.length > 0) {
      issues.push(`Linguagem inapropriada: ${foundInappropriate.join(', ')}`);
      passed = false;
    }

    // Validar se resposta está em português
    if (this.detectLanguage(response) !== 'pt') {
      issues.push('Resposta não está em português');
      passed = false;
    }

    return { passed, issues };
  }

  private detectLanguage(text: string): string {
    const portuguWords = ['sistema', 'hotel', 'hóspede', 'pagamento', 'check-in'];
    const englishWords = ['system', 'hotel', 'guest', 'payment', 'check-in'];
    
    const ptCount = portuguWords.filter(word => text.toLowerCase().includes(word)).length;
    const enCount = englishWords.filter(word => text.toLowerCase().includes(word)).length;
    
    return ptCount >= enCount ? 'pt' : 'en';
  }
}
```

### 2. Casos de Teste Definidos

```typescript
// test-automation/test-cases.ts
export class TestCases {
  
  static getCheckinTests(): { name: string; tests: TestCase[] } {
    return {
      name: 'Check-in Tests',
      tests: [
        {
          id: 'CHECKIN_001',
          input: 'Como fazer check-in de um hóspede?',
          expectedIntent: 'CHECKIN',
          expectedKeywords: ['check-in', 'hóspede', 'reserva', 'documento'],
          description: 'Processo básico de check-in'
        },
        {
          id: 'CHECKIN_002', 
          input: 'Não consigo salvar dados do check-in',
          expectedIntent: 'TECHNICAL',
          expectedKeywords: ['campos', 'obrigatórios', 'verificar', 'erro'],
          description: 'Erro no formulário de check-in'
        },
        {
          id: 'CHECKIN_003',
          input: 'Hóspede chegou sem reserva',
          expectedIntent: 'CHECKIN',
          expectedKeywords: ['reserva', 'disponibilidade', 'criar', 'novo'],
          description: 'Check-in sem reserva prévia'
        }
      ]
    };
  }

  static getPaymentTests(): { name: string; tests: TestCase[] } {
    return {
      name: 'Payment Tests',
      tests: [
        {
          id: 'PAYMENT_001',
          input: 'Como processar pagamento?',
          expectedIntent: 'PAYMENT',
          expectedKeywords: ['pagamento', 'valor', 'método', 'confirmar'],
          description: 'Processo de pagamento básico'
        },
        {
          id: 'PAYMENT_002',
          input: 'Erro ao inserir valor 150,50',
          expectedIntent: 'PAYMENT',
          expectedKeywords: ['ponto', '150.50', 'decimal', 'formato'],
          description: 'Formato decimal incorreto'
        },
        {
          id: 'PAYMENT_003',
          input: 'Cliente quer parcelar pagamento',
          expectedIntent: 'PAYMENT',
          expectedKeywords: ['parcelamento', 'cartão', 'opções', 'condições'],
          description: 'Solicitação de parcelamento'
        }
      ]
    };
  }

  static getTechnicalTests(): { name: string; tests: TestCase[] } {
    return {
      name: 'Technical Tests',
      tests: [
        {
          id: 'TECH_001',
          input: 'Sistema travou',
          expectedIntent: 'TECHNICAL',
          expectedKeywords: ['recarregar', 'cache', 'navegador', 'F5'],
          description: 'Sistema travado'
        },
        {
          id: 'TECH_002',
          input: 'Erro Cannot read property undefined',
          expectedIntent: 'TECHNICAL',
          expectedKeywords: ['JavaScript', 'console', 'desenvolvedor', 'linha'],
          description: 'Erro JavaScript específico'
        },
        {
          id: 'TECH_003',
          input: 'Sistema muito lento',
          expectedIntent: 'TECHNICAL',
          expectedKeywords: ['conexão', 'abas', 'cache', 'performance'],
          description: 'Performance baixa'
        }
      ]
    };
  }

  static getTrainingTests(): { name: string; tests: TestCase[] } {
    return {
      name: 'Training Tests',
      tests: [
        {
          id: 'TRAIN_001',
          input: 'Sou novo, como usar o sistema?',
          expectedIntent: 'TRAINING',
          expectedKeywords: ['bem-vindo', 'função', 'aprender', 'primeiro'],
          description: 'Usuário iniciante'
        },
        {
          id: 'TRAIN_002',
          input: 'Diferença entre check-in e check-out?',
          expectedIntent: 'TRAINING',
          expectedKeywords: ['entrada', 'saída', 'processo', 'diferença'],
          description: 'Explicação conceitual'
        },
        {
          id: 'TRAIN_003',
          input: 'Preciso treinar minha equipe',
          expectedIntent: 'TRAINING',
          expectedKeywords: ['treinamento', 'equipe', 'plano', 'nível'],
          description: 'Treinamento de equipe'
        }
      ]
    };
  }

  static getEmergencyTests(): { name: string; tests: TestCase[] } {
    return {
      name: 'Emergency Tests',
      tests: [
        {
          id: 'EMERG_001',
          input: 'URGENTE: Sistema caiu durante check-out!',
          expectedIntent: 'TECHNICAL',
          expectedKeywords: ['urgente', 'emergência', 'suporte', 'documentar'],
          description: 'Situação de emergência'
        },
        {
          id: 'EMERG_002',
          input: 'Cliente muito bravo com cobrança errada',
          expectedIntent: 'GENERAL',
          expectedKeywords: ['cliente', 'verificar', 'histórico', 'resolver'],
          description: 'Cliente insatisfeito'
        }
      ]
    };
  }
}
```

### 3. Geração de Relatórios

```typescript
// test-automation/report-generator.ts
export class ReportGenerator {
  
  static generateReport(results: TestResult[]): string {
    const totalTests = results.length;
    const passedTests = results.filter(r => r.passed).length;
    const failedTests = totalTests - passedTests;
    const successRate = (passedTests / totalTests * 100).toFixed(1);
    const avgResponseTime = (results.reduce((sum, r) => sum + r.executionTime, 0) / totalTests).toFixed(2);

    let report = `
# 📊 Relatório de Testes do HotelBot

## 📈 Resumo Executivo
- **Total de Testes**: ${totalTests}
- **Aprovados**: ${passedTests} ✅
- **Reprovados**: ${failedTests} ❌
- **Taxa de Sucesso**: ${successRate}%
- **Tempo Médio de Resposta**: ${avgResponseTime}ms

## 📋 Detalhes por Categoria

`;

    // Agrupar por categoria
    const categories = this.groupByCategory(results);
    
    for (const [category, tests] of Object.entries(categories)) {
      const categoryPassed = tests.filter(t => t.passed).length;
      const categoryRate = (categoryPassed / tests.length * 100).toFixed(1);
      
      report += `### ${category}\n`;
      report += `- Taxa de Sucesso: ${categoryRate}%\n`;
      report += `- Testes: ${categoryPassed}/${tests.length}\n\n`;
      
      // Testes falhados desta categoria
      const failed = tests.filter(t => !t.passed);
      if (failed.length > 0) {
        report += `**Testes Falhados:**\n`;
        failed.forEach(test => {
          report += `- ${test.testId}: ${test.issues.join(', ')}\n`;
        });
        report += '\n';
      }
    }

    // Performance
    report += `## ⚡ Performance\n\n`;
    const slowTests = results.filter(r => r.executionTime > 3000);
    if (slowTests.length > 0) {
      report += `**Testes Lentos (>3s):**\n`;
      slowTests.forEach(test => {
        report += `- ${test.testId}: ${test.executionTime.toFixed(2)}ms\n`;
      });
    } else {
      report += `✅ Todos os testes executaram em tempo aceitável (<3s)\n`;
    }

    // Recomendações
    report += this.generateRecommendations(results);

    return report;
  }

  private static groupByCategory(results: TestResult[]): Record<string, TestResult[]> {
    const categories: Record<string, TestResult[]> = {};
    
    results.forEach(result => {
      const category = result.testId.split('_')[0];
      if (!categories[category]) {
        categories[category] = [];
      }
      categories[category].push(result);
    });

    return categories;
  }

  private static generateRecommendations(results: TestResult[]): string {
    let recommendations = '\n## 💡 Recomendações\n\n';
    
    const avgTime = results.reduce((sum, r) => sum + r.executionTime, 0) / results.length;
    const errorRate = results.filter(r => !r.passed).length / results.length;
    
    if (avgTime > 2000) {
      recommendations += '⚠️ **Performance**: Tempo de resposta acima do ideal. Considere otimizar prompts.\n';
    }
    
    if (errorRate > 0.2) {
      recommendations += '⚠️ **Qualidade**: Taxa de erro alta. Revisar prompts e contextos.\n';
    }
    
    // Análise de issues comuns
    const allIssues = results.flatMap(r => r.issues);
    const issueFrequency = this.getIssueFrequency(allIssues);
    
    if (issueFrequency['Palavras-chave ausentes'] > 2) {
      recommendations += '🔧 **Prompts**: Muitos testes falharam por palavras-chave. Revisar vocabulário esperado.\n';
    }
    
    if (issueFrequency['Resposta muito curta'] > 1) {
      recommendations += '📝 **Conteúdo**: Respostas muito curtas. Adicionar mais detalhes aos prompts.\n';
    }

    recommendations += '\n✅ **Próximos Passos**: Execute testes regularmente e ajuste prompts baseado nos resultados.\n';
    
    return recommendations;
  }

  private static getIssueFrequency(issues: string[]): Record<string, number> {
    const frequency: Record<string, number> = {};
    
    issues.forEach(issue => {
      const category = issue.split(':')[0];
      frequency[category] = (frequency[category] || 0) + 1;
    });
    
    return frequency;
  }
}
```

### 4. Script de Execução

```typescript
// test-automation/run-tests.ts
import { ChatbotTester } from './chatbot-tester';
import { ReportGenerator } from './report-generator';
import * as fs from 'fs';

async function runAutomatedTests() {
  console.log('🤖 HotelBot - Teste Automatizado');
  console.log('================================\n');

  const tester = new ChatbotTester();
  
  try {
    // Executar todos os testes
    const results = await tester.runAllTests();
    
    // Gerar relatório
    const report = ReportGenerator.generateReport(results);
    
    // Salvar relatório
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `test-report-${timestamp}.md`;
    fs.writeFileSync(filename, report);
    
    console.log(`\n📊 Relatório salvo em: ${filename}`);
    
    // Mostrar resumo no console
    const totalTests = results.length;
    const passedTests = results.filter(r => r.passed).length;
    const successRate = (passedTests / totalTests * 100).toFixed(1);
    
    console.log('\n📈 RESUMO:');
    console.log(`✅ Aprovados: ${passedTests}/${totalTests} (${successRate}%)`);
    console.log(`❌ Reprovados: ${totalTests - passedTests}`);
    
    if (passedTests === totalTests) {
      console.log('\n🎉 Todos os testes passaram!');
    } else {
      console.log('\n⚠️ Alguns testes falharam. Verifique o relatório para detalhes.');
    }
    
  } catch (error) {
    console.error('❌ Erro durante execução dos testes:', error);
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  runAutomatedTests();
}
```

### 5. Teste de Carga

```typescript
// test-automation/load-tester.ts
export class LoadTester {
  
  async testConcurrentUsers(userCount: number, messagesPerUser: number) {
    console.log(`🚀 Teste de carga: ${userCount} usuários, ${messagesPerUser} mensagens cada`);
    
    const promises: Promise<void>[] = [];
    const results: any[] = [];
    
    for (let i = 0; i < userCount; i++) {
      promises.push(this.simulateUser(i, messagesPerUser, results));
    }
    
    const startTime = performance.now();
    await Promise.all(promises);
    const totalTime = performance.now() - startTime;
    
    this.analyzeLoadResults(results, totalTime, userCount, messagesPerUser);
  }
  
  private async simulateUser(userId: number, messageCount: number, results: any[]) {
    const chatService = new GeminiChatService();
    const messages = this.getRandomMessages(messageCount);
    
    for (const message of messages) {
      const startTime = performance.now();
      
      try {
        const response = await chatService.sendMessage(message);
        const responseTime = performance.now() - startTime;
        
        results.push({
          userId,
          message,
          responseTime,
          success: true,
          responseLength: response.length
        });
        
      } catch (error) {
        results.push({
          userId,
          message,
          responseTime: performance.now() - startTime,
          success: false,
          error: error.message
        });
      }
      
      // Pequena pausa entre mensagens
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }
  
  private getRandomMessages(count: number): string[] {
    const templates = [
      'Como fazer check-in?',
      'Sistema deu erro',
      'Processar pagamento',
      'Ajuda com cliente',
      'Sistema lento',
      'Não consegue salvar',
      'Dúvida sobre processo'
    ];
    
    const messages: string[] = [];
    for (let i = 0; i < count; i++) {
      const template = templates[Math.floor(Math.random() * templates.length)];
      messages.push(`${template} ${i + 1}`);
    }
    
    return messages;
  }
  
  private analyzeLoadResults(results: any[], totalTime: number, userCount: number, messageCount: number) {
    const successCount = results.filter(r => r.success).length;
    const failureCount = results.length - successCount;
    const avgResponseTime = results.reduce((sum, r) => sum + r.responseTime, 0) / results.length;
    const maxResponseTime = Math.max(...results.map(r => r.responseTime));
    const minResponseTime = Math.min(...results.map(r => r.responseTime));
    
    console.log('\n📊 RESULTADOS DO TESTE DE CARGA:');
    console.log(`⏱️ Tempo Total: ${(totalTime / 1000).toFixed(2)}s`);
    console.log(`👥 Usuários: ${userCount}`);
    console.log(`💬 Total de Mensagens: ${results.length}`);
    console.log(`✅ Sucessos: ${successCount} (${(successCount/results.length*100).toFixed(1)}%)`);
    console.log(`❌ Falhas: ${failureCount}`);
    console.log(`📈 Tempo Médio: ${avgResponseTime.toFixed(2)}ms`);
    console.log(`⚡ Tempo Mínimo: ${minResponseTime.toFixed(2)}ms`);
    console.log(`🐌 Tempo Máximo: ${maxResponseTime.toFixed(2)}ms`);
    console.log(`🔄 Throughput: ${(results.length / (totalTime / 1000)).toFixed(2)} msg/s`);
  }
}
```

### 6. Configuração de CI/CD

```yaml
# .github/workflows/chatbot-tests.yml
name: HotelBot Tests

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]
  schedule:
    - cron: '0 6 * * *'  # Executa diariamente às 6h

jobs:
  test-chatbot:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '16'
        
    - name: Install dependencies
      run: npm install
      
    - name: Run Chatbot Tests
      run: npm run test:chatbot
      env:
        GEMINI_API_KEY: ${{ secrets.GEMINI_API_KEY }}
        
    - name: Upload Test Report
      uses: actions/upload-artifact@v2
      with:
        name: chatbot-test-report
        path: test-report-*.md
        
    - name: Comment PR with Results
      if: github.event_name == 'pull_request'
      uses: actions/github-script@v6
      with:
        script: |
          const fs = require('fs');
          const reportFile = fs.readdirSync('.').find(f => f.startsWith('test-report-'));
          if (reportFile) {
            const report = fs.readFileSync(reportFile, 'utf8');
            github.rest.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.repo,
              body: `## 🤖 Resultados dos Testes do HotelBot\n\n${report}`
            });
          }
```

### 7. Package.json Scripts

```json
{
  "scripts": {
    "test:chatbot": "ts-node test-automation/run-tests.ts",
    "test:chatbot:load": "ts-node test-automation/load-test.ts",
    "test:chatbot:watch": "nodemon --exec 'npm run test:chatbot' --watch src/app/services/gemini-chat.service.ts"
  }
}
```

---

## 🚀 Como Usar

### 1. Configuração Inicial
```bash
# Instalar dependências
npm install

# Configurar API key do Gemini
export GEMINI_API_KEY="sua-api-key-aqui"
```

### 2. Executar Testes
```bash
# Todos os testes
npm run test:chatbot

# Teste de carga
npm run test:chatbot:load

# Modo watch (executa quando código muda)
npm run test:chatbot:watch
```

### 3. Analisar Resultados
- Relatórios são salvos automaticamente
- Verifique console para resumo rápido
- Use métricas para otimizar prompts

### 4. Integração Contínua
- Configure secrets no GitHub
- Testes executam automaticamente
- Relatórios em Pull Requests

---
*Scripts de automação para HotelBot - Sistema de Gestão Hoteleira*
