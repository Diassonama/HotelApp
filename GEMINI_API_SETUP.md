# 🔑 Como Configurar a API do Google Gemini

## ❌ Problema Atual
Você está recebendo o erro: `API keys are not supported by this API. Expected OAuth2 access token`

Isso significa que a chave que você está usando não é do tipo correto para o Google AI.

## ✅ Solução: Obter a Chave Correta

### Passo 1: Acessar o Google AI Studio
1. Vá para: **https://makersuite.google.com/app/apikey**
2. Faça login com sua conta Google
3. Se necessário, aceite os termos de uso

### Passo 2: Criar uma Nova API Key
1. Clique em **"Create API key"**
2. Escolha **"Create API key in new project"** (recomendado)
3. Aguarde a criação da chave

### Passo 3: Copiar a Chave
- A chave terá o formato: `AIza...` (não `AQ.Ab8RN6L...`)
- **IMPORTANTE**: Esta é uma chave do Google AI, não do Google Cloud

### Passo 4: Configurar no Projeto
1. Abra: `src/environments/environment.ts`
2. Substitua:
   ```typescript
   GEMINI_API_KEY: 'COLE_SUA_CHAVE_GOOGLE_AI_STUDIO_AQUI'
   ```
   Por:
   ```typescript
   GEMINI_API_KEY: 'AIza..._sua_chave_real_aqui'
   ```

### Passo 5: Reiniciar o Servidor
```bash
# Pare o servidor (Ctrl+C)
npm start
```

## 🔍 Diferenças Entre as APIs

| ❌ Errado | ✅ Correto |
|-----------|------------|
| Google Cloud API Key | Google AI Studio API Key |
| Formato: `AQ.Ab8RN6L...` | Formato: `AIza...` |
| OAuth2 Token | API Key simples |
| cloud.google.com | makersuite.google.com |

## 🆓 Limites Gratuitos

O Google AI Studio oferece:
- **60 requisições por minuto**
- **1500 requisições por dia**
- **Gratuito** para desenvolvimento

## 🔒 Segurança

### ⚠️ Para Desenvolvimento:
- Tudo bem usar a chave diretamente no `environment.ts`
- **NÃO** faça commit da chave para repositórios públicos

### 🔐 Para Produção:
1. Use variáveis de ambiente
2. Configure no servidor/hosting
3. Nunca exponha a chave no frontend

## 🛠️ Testando a Configuração

Após configurar corretamente:
1. Abra o chat do AI Assistant
2. Digite uma pergunta simples: "Olá"
3. Se funcionar, verá uma resposta do assistente
4. Se der erro, verifique o console do navegador

## 📞 Suporte

Se ainda tiver problemas:
1. Verifique se a chave é do Google AI Studio
2. Confirme se ela começa com `AIza`
3. Teste a chave diretamente no AI Studio
4. Verifique sua conexão com internet

---

**🎯 Lembre-se:** Use sempre o **Google AI Studio** (makersuite.google.com), não o Google Cloud Console!
