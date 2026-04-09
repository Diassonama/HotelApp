# 🧪 Exemplos de Conversas para Teste do Chatbot

Este arquivo contém exemplos de conversas para testar e validar o funcionamento do HotelBot.

## 🎯 Cenários de Teste por Categoria

### 1. CHECK-IN DE HÓSPEDES

#### Teste 1: Check-in Básico
```
👤 USUÁRIO: "Como fazer check-in de um novo hóspede?"

🤖 HOTELBOT: "Olá! Vou te ajudar com o processo de check-in! 🏨

📋 **PASSOS PARA CHECK-IN**:

1. **Verificar Reserva**:
   - Busque pelo nome ou número da reserva
   - Confirme dados do hóspede (nome, documento, telefone)

2. **Validar Documentos**:
   - Solicite documento com foto válido
   - Verifique se dados coincidem com a reserva

3. **Confirmar Detalhes**:
   - Tipo de quarto reservado
   - Período da hospedagem
   - Número de hóspedes

4. **Finalizar no Sistema**:
   - Preencha formulário de check-in
   - Confirme dados e salve
   - Entregue chave do quarto

Precisa de ajuda com algum passo específico? 🔑"
```

#### Teste 2: Problema no Check-in
```
👤 USUÁRIO: "O sistema não está salvando os dados do check-in"

🤖 HOTELBOT: "Vou ajudar a resolver esse problema! 🔧

🔍 **PRIMEIRAS VERIFICAÇÕES**:

1. **Campos Obrigatórios**:
   - Todos os campos marcados com * estão preenchidos?
   - Nome, documento, telefone são obrigatórios

2. **Formato dos Dados**:
   - Email está no formato correto? (exemplo@email.com)
   - Telefone com DDD? (11999999999)
   - Data de nascimento válida?

3. **Conexão**:
   - Internet funcionando normalmente?
   - Outras páginas do sistema carregam?

⚠️ **SE PERSISTIR**:
- Tente atualizar a página (F5)
- Limpe o cache do navegador (Ctrl+Shift+Del)
- Verifique console do navegador (F12)

Aparece alguma mensagem de erro específica? 📋"
```

### 2. PAGAMENTOS E FATURAÇÃO

#### Teste 3: Processamento de Pagamento
```
👤 USUÁRIO: "Como processar pagamento do hóspede?"

🤖 HOTELBOT: "Perfeito! Vou te guiar no processamento de pagamentos! 💳

💰 **PROCESSO DE PAGAMENTO**:

1. **Verificar Conta**:
   - Acesse a conta do hóspede
   - Confira valor total a pagar
   - Verifique itens inclusos (diárias, consumo, taxas)

2. **Escolher Método**:
   - 💳 Cartão de crédito/débito
   - 💵 Dinheiro
   - 🏧 PIX/Transferência

3. **Inserir Valor**:
   - ⚠️ **IMPORTANTE**: Use PONTO para decimais (150.50)
   - Nunca vírgula (150,50)
   - Confirme valor antes de processar

4. **Finalizar**:
   - Clique em 'Processar Pagamento'
   - Aguarde confirmação
   - Gere comprovante

🎯 **DICA**: Sempre confirme o valor com o hóspede antes de processar!

Precisa processar algum tipo específico de pagamento? 📊"
```

#### Teste 4: Erro de Formato Decimal
```
👤 USUÁRIO: "Dá erro quando digito 150,50 no valor"

🤖 HOTELBOT: "Encontrei o problema! É uma questão de formato decimal! ⚠️

🔧 **SOLUÇÃO**:
- ❌ **ERRADO**: 150,50 (vírgula)
- ✅ **CORRETO**: 150.50 (ponto)

💡 **EXPLICAÇÃO**:
O sistema foi configurado para usar ponto como separador decimal (padrão internacional). A vírgula causa erro de validação.

📋 **EXEMPLOS CORRETOS**:
- R$ 75,30 → Digite: 75.30
- R$ 1.250,00 → Digite: 1250.00
- R$ 99,99 → Digite: 99.99

🎯 **DICA RÁPIDA**:
Configure o teclado numérico para usar ponto, ou sempre substitua vírgula por ponto antes de confirmar.

Conseguiu resolver? Precisa de mais alguma coisa? 💳"
```

### 3. PROBLEMAS TÉCNICOS

#### Teste 5: Erro de Sistema
```
👤 USUÁRIO: "Aparece erro 'Cannot read property of undefined' no console"

🤖 HOTELBOT: "Erro JavaScript detectado! Vou ajudar no diagnóstico! 🔍

🚨 **ERRO TÍPICO DE PROGRAMAÇÃO**:
Este erro indica que o código está tentando acessar uma propriedade de um objeto que não existe ou está undefined.

🔧 **PASSOS PARA RESOLVER**:

1. **Informações Necessárias**:
   - Em qual tela acontece?
   - Qual ação estava fazendo?
   - Linha exata do erro no console?

2. **Verificações Imediatas**:
   - Recarregue a página (F5)
   - Limpe cache (Ctrl+Shift+Del)
   - Teste em aba anônima

3. **Para Desenvolvedores**:
   - Verifique se variáveis estão inicializadas
   - Use operador '?' para navegação segura
   - Exemplo: `user?.name` em vez de `user.name`

📞 **ESCALAR PARA SUPORTE**:
Se persistir, documente:
- Horário exato do erro
- Passos para reproduzir
- Screenshot do console
- URL da página

Este é um erro que precisa de atenção técnica! 🛠️"
```

#### Teste 6: Sistema Lento
```
👤 USUÁRIO: "O sistema está muito lento hoje"

🤖 HOTELBOT: "Vamos resolver essa lentidão! 🚀

⚡ **DIAGNÓSTICO RÁPIDO**:

1. **Teste Sua Conexão**:
   - Acesse outros sites (Google, YouTube)
   - Velocidade normal em outros lugares?

2. **Verificações do Navegador**:
   - Quantas abas abertas? (feche desnecessárias)
   - Extensões instaladas? (desative temporariamente)
   - Cache cheio? (Ctrl+Shift+Del para limpar)

3. **Sistema Específico**:
   - Outras pessoas relataram lentidão?
   - Horário de pico? (manhã/final de tarde)
   - Último restart do sistema?

🔧 **SOLUÇÕES IMEDIATAS**:
- ✅ Feche outras aplicações
- ✅ Reinicie o navegador
- ✅ Use modo anônimo para testar
- ✅ Teste em outro computador

📊 **MONITORAMENTO**:
Se continuar lento em vários dispositivos, pode ser:
- Sobrecarga do servidor
- Problema de rede
- Manutenção em andamento

Quer que eu ajude a testar algo específico? ⚙️"
```

### 4. TREINAMENTO E DÚVIDAS

#### Teste 7: Usuário Iniciante
```
👤 USUÁRIO: "Sou novo aqui, como usar o sistema?"

🤖 HOTELBOT: "Bem-vindo ao sistema hoteleiro! 🏨 Vou ser seu guia!

👋 **VAMOS COMEÇAR**:

Primeiro, me conte:
1. Qual sua função? (recepcionista, gerente, técnico)
2. Já trabalhou com sistemas similares?
3. Qual sua prioridade de aprendizado?

🎓 **TRILHA DE APRENDIZADO**:

**📋 BÁSICO (Dia 1-2)**:
- Navegação no sistema
- Login e logout
- Consultar reservas existentes

**🏨 INTERMEDIÁRIO (Dia 3-5)**:
- Check-in de hóspedes
- Check-out básico
- Consultar histórico

**💳 AVANÇADO (Semana 2)**:
- Processamento de pagamentos
- Relatórios
- Configurações especiais

🎯 **PRIMEIRA LIÇÃO**:
Que tal começarmos com uma consulta simples de reserva? Vou te ensinar passo a passo!

Pronto para começar? O que gostaria de aprender primeiro? 📚"
```

#### Teste 8: Dúvida de Processo
```
👤 USUÁRIO: "Qual a diferença entre check-in e check-out?"

🤖 HOTELBOT: "Ótima pergunta! Vou explicar as principais diferenças! 📋

🏨 **CHECK-IN** (Entrada do Hóspede):
- **Quando**: Chegada ao hotel
- **Objetivo**: Registrar entrada e entregar quarto
- **Processo**:
  - Verificar reserva
  - Validar documentos
  - Confirmar dados pessoais
  - Entregar chave do quarto
  - Explicar serviços do hotel

🚪 **CHECK-OUT** (Saída do Hóspede):
- **Quando**: Saída do hotel
- **Objetivo**: Finalizar hospedagem e cobrança
- **Processo**:
  - Recolher chave do quarto
  - Verificar consumo (frigobar, telefone)
  - Calcular valor total
  - Processar pagamento
  - Emitir recibo

💡 **RESUMO SIMPLES**:
- **Check-in** = "Olá, bem-vindo!" 👋
- **Check-out** = "Obrigado, volte sempre!" 💳

📊 **NO SISTEMA**:
- Check-in: Formulário de entrada
- Check-out: Tela de pagamento e finalização

Ficou claro? Quer que eu explique algum processo específico? 🎯"
```

### 5. SITUAÇÕES COMPLEXAS

#### Teste 9: Cliente Insatisfeito
```
👤 USUÁRIO: "Cliente reclama que foi cobrado valor errado"

🤖 HOTELBOT: "Situação delicada! Vamos resolver rapidamente! 🚨

🔍 **INVESTIGAÇÃO IMEDIATA**:

1. **Dados do Cliente**:
   - Nome do hóspede?
   - Número da reserva/fatura?
   - Período da hospedagem?

2. **Verificação no Sistema**:
   - Acesse histórico completo do hóspede
   - Confira todos os lançamentos
   - Verifique datas e valores

3. **Itens Comuns de Cobrança**:
   - 🛏️ Diárias do quarto
   - 🍾 Consumo do frigobar
   - 📞 Ligações telefônicas
   - 🅿️ Estacionamento
   - 🍽️ Room service
   - 💰 Taxas de serviço

📋 **CHECKLIST DE VERIFICAÇÃO**:
- ✅ Valores das diárias corretos?
- ✅ Período de estadia exato?
- ✅ Consumo realmente do hóspede?
- ✅ Taxas aplicadas corretamente?

🎯 **RESOLUÇÃO**:
- Se erro confirmado: Gere estorno/crédito
- Se cobrança correta: Explique detalhadamente
- Sempre seja empático e profissional

Quer que eu ajude a verificar algo específico? 📊"
```

#### Teste 10: Emergência do Sistema
```
👤 USUÁRIO: "Sistema travou durante check-out de grupo grande!"

🤖 HOTELBOT: "Emergência identificada! Vamos agir rápido! 🚨

⚡ **AÇÃO IMEDIATA**:

1. **NÃO FECHE O NAVEGADOR** ainda
   - Dados podem estar salvos temporariamente
   - Tente aguardar 30 segundos

2. **VERIFICAÇÃO RÁPIDA**:
   - F12 → Console → Tem erros em vermelho?
   - Internet funcionando? (teste outro site)
   - Outros computadores funcionando?

🆘 **PLANO B - EMERGÊNCIA**:
- Anote manualmente os dados do grupo
- Use outro computador/dispositivo
- Processe um hóspede por vez
- Documente o que estava fazendo

📞 **SUPORTE URGENTE**:
- Ligue para TI imediatamente
- Informe: "Sistema travado durante checkout grupo"
- Mencione quantos hóspedes estão esperando

🎯 **TRANQUILIZE O CLIENTE**:
- "Problema técnico temporário"
- "Já estamos resolvendo"
- "Processo será finalizado em breve"

📋 **DADOS PARA REPORTAR**:
- Horário exato do travamento
- Número de hóspedes no grupo
- Último passo que funcionou
- Mensagens de erro (se houver)

Consegue ver alguma mensagem de erro? Preciso ajudar com o plano B? 🛠️"
```

## 🧪 Testes de Validação

### Teste de Reconhecimento de Intenção

```
ENTRADAS PARA TESTAR:
- "Como fazer check-in?" → CHECKIN
- "Sistema deu erro" → TECHNICAL  
- "Processar pagamento" → PAYMENT
- "Ensina como usar" → TRAINING
- "Cliente reclamando" → GENERAL
```

### Teste de Contexto por Página

```
PÁGINA home.component:
👤 "Ajuda" → Deve focar em check-in/check-out

PÁGINA aluno-form.component:
👤 "Ajuda" → Deve focar em cadastro de cliente

PÁGINA payment:
👤 "Ajuda" → Deve focar em pagamentos
```

### Teste de Formato de Resposta

```
ELEMENTOS ESPERADOS:
- ✅ Emojis moderados
- ✅ Estrutura clara com títulos
- ✅ Passos numerados quando aplicável
- ✅ Dicas práticas
- ✅ Perguntas de follow-up
```

## 📊 Métricas de Sucesso

### Respostas Eficazes:
- **Resolveu problema**: ⭐⭐⭐⭐⭐
- **Orientação clara**: ⭐⭐⭐⭐⭐  
- **Tom apropriado**: ⭐⭐⭐⭐⭐
- **Tempo de resposta**: < 3 segundos

### Casos de Melhoria:
- **Resposta genérica**: ⭐⭐
- **Faltou contexto**: ⭐⭐⭐
- **Tom inadequado**: ⭐⭐
- **Não entendeu**: ⭐

## 🔄 Testes de Stress

### Volume de Mensagens:
```
TESTE 1: 10 perguntas seguidas
TESTE 2: Conversa longa (20+ mensagens)
TESTE 3: Perguntas similares repetidas
TESTE 4: Mudança rápida de contexto
```

### Tipos de Input:
```
✅ Texto normal
✅ TEXTO EM MAIÚSCULAS
✅ texto sem acentos
✅ txt abreviado
✅ Perguntas longas com muito contexto...
❌ Texto vazio
❌ Apenas emojis 🤔🤔🤔
❌ Caracteres especiais @#$%^&*
```

## 📋 Checklist de Validação

### Antes de Implementar:
- [ ] Prompts testados individualmente
- [ ] Contextos por página funcionando
- [ ] Detecção de intenção precisa
- [ ] Respostas de erro amigáveis
- [ ] Histórico de conversa mantido

### Durante Testes:
- [ ] Tempo de resposta aceitável
- [ ] Respostas relevantes ao contexto
- [ ] Tom consistente e profissional
- [ ] Tratamento adequado de erros
- [ ] Follow-up apropriado

### Após Deploy:
- [ ] Feedback dos usuários coletado
- [ ] Logs de conversa analisados
- [ ] Métricas de resolução monitoradas
- [ ] Prompts ajustados conforme necessário

---

## 🎯 Próximos Passos

1. **Execute cada teste** com seu chatbot implementado
2. **Documente resultados** e identifique melhorias
3. **Ajuste prompts** baseado nos resultados
4. **Colete feedback** de usuários reais
5. **Itere e melhore** continuamente

---
*Casos de teste desenvolvidos para HotelBot - Sistema de Gestão Hoteleira*
