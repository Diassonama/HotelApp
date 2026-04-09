# Correção do Formulário de Utilizador - Atualização com Senha e Perfil

## Problema Identificado
O método `onUpdate()` não estava enviando corretamente a senha e o perfil selecionado para o backend durante a atualização dos dados do utilizador.

## Alterações Realizadas

### 1. **Método onUpdate() Corrigido**
```typescript
onUpdate(): void {
  if (this.UtilizadorForm.valid) {
    this.isSubmitting = true;
    console.log('Dados para atualização:', this.dados);
    
    const formData = this.prepareUpdateFormData(); // ✅ Novo método específico para update
    console.log('Dados preparados para envio:', formData);

    this.service.actualizar(formData).subscribe({ // ✅ Usar dados preparados ao invés de this.UtilizadorForm.value
      // ... resto do código
    });
  }
}
```

**ANTES:** 
- Chamava `this.populateForm()` que não retorna dados
- Enviava `this.UtilizadorForm.value` diretamente

**DEPOIS:**
- Chama `this.prepareUpdateFormData()` que prepara dados específicos para atualização
- Inclui logs para debug
- Envia dados estruturados corretamente

### 2. **Novo Método prepareUpdateFormData()**
```typescript
private prepareUpdateFormData(): any {
  const formValue = this.UtilizadorForm.value;

  const updateData: any = {
    id: this.dados?.id || formValue.id,
    primeiroNome: formValue.primeiroNome,
    ultimoNome: formValue.ultimoNome,
    email: formValue.email,
    perfil: formValue.perfil // ✅ Sempre incluir o perfil na atualização
  };

  // ✅ Incluir senha apenas se foi preenchida
  if (formValue.senha && formValue.senha.trim() !== '') {
    updateData.senha = formValue.senha;
  }

  return updateData;
}
```

**Características:**
- ✅ **Perfil sempre incluído** na atualização
- ✅ **Senha condicional** - só inclui se foi preenchida
- ✅ **ID sempre presente** para identificar o registro
- ✅ **Dados limpos** e estruturados

### 3. **Método prepareFormData() Atualizado**
```typescript
private prepareFormData(): any {
  const formValue = this.UtilizadorForm.value;

  return {
    primeiroNome: formValue.primeiroNome,
    ultimoNome: formValue.ultimoNome,
    email: formValue.email,
    senha: formValue.senha || undefined,
    perfil: formValue.perfil,
    id: this.dados?.id ? this.dados.id : undefined // ✅ Proteção contra dados nulos
  };
}
```

### 4. **Validação de Senha Melhorada**
```typescript
private populateForm(): void {
  // ... código de população dos campos ...

  // ✅ No modo edição, senha não é obrigatória mas mantém validação de tamanho
  const senhaControl = this.UtilizadorForm.get('senha');
  if (senhaControl) {
    senhaControl.clearValidators();
    senhaControl.setValidators([Validators.minLength(8)]); // Validação condicional
    senhaControl.updateValueAndValidity();
  }
}
```

## Funcionalidades Implementadas

### ✅ **Atualização Completa**
- Perfil sempre enviado na atualização
- Senha opcional (só envia se preenchida)
- Todos os outros campos sempre atualizados

### ✅ **Validação Inteligente**
- No modo criação: senha obrigatória
- No modo edição: senha opcional mas com validação de tamanho se preenchida
- Perfil sempre obrigatório

### ✅ **Logs de Debug**
- Log dos dados recebidos
- Log dos dados preparados para envio
- Facilita troubleshooting

### ✅ **Proteção de Dados**
- Verificação de nulos
- Trim de espaços em branco na senha
- Estrutura de dados consistente

## Fluxo de Atualização

1. **Usuário preenche formulário** (senha opcional)
2. **onUpdate() é chamado**
3. **prepareUpdateFormData() prepara dados:**
   - Inclui sempre: id, primeiroNome, ultimoNome, email, perfil
   - Inclui condicionalmente: senha (se preenchida)
4. **Dados enviados para service.actualizar()**
5. **Backend recebe dados estruturados corretamente**

## Resultado
✅ O formulário agora envia corretamente:
- **Perfil selecionado** sempre na atualização
- **Senha** apenas quando preenchida
- **Todos os outros dados** sempre atualizados
- **ID** para identificação do registro

---
**Data:** 18 de agosto de 2025  
**Componente:** utilizador-form.component.ts  
**Status:** ✅ Correção implementada com sucesso
