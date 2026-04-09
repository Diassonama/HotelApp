# Fechar Conta Restaurante

Este projeto é uma aplicação para gerenciar o fechamento de contas em um restaurante. Ele permite que os usuários finalizem pedidos, fechem contas e imprimam faturas de forma eficiente.

## Estrutura do Projeto

A estrutura do projeto é organizada da seguinte forma:

```
fechar-conta-restaurante
├── src
│   ├── app
│   │   └── pages
│   │       └── Restaurant
│   │           └── fechar-conta-restaurante
│   │               ├── fechar-conta-restaurante.component.ts
│   │               ├── fechar-conta-restaurante.component.html
│   │               ├── fechar-conta-restaurante.component.scss
│   │               ├── fechar-conta-restaurante.component.spec.ts
│   │               └── models
│   │                   ├── conta.interface.ts
│   │                   ├── pagamento.interface.ts
│   │                   └── impressao.interface.ts
│   └── services
│       ├── conta.service.ts
│       ├── pagamento.service.ts
│       └── impressao.service.ts
├── package.json
├── angular.json
└── README.md
```

## Funcionalidades

- **Fechar Conta**: Permite que o usuário finalize a conta de uma mesa, calculando o total e aplicando descontos, se necessário.
- **Finalizar Pedido**: O usuário pode finalizar o pedido e processar o pagamento através de diferentes métodos.
- **Imprimir Fatura**: Gera uma fatura detalhada do pedido, que pode ser impressa para o cliente.

## Instalação

1. Clone o repositório:
   ```
   git clone <URL_DO_REPOSITORIO>
   ```
2. Navegue até o diretório do projeto:
   ```
   cd fechar-conta-restaurante
   ```
3. Instale as dependências:
   ```
   npm install
   ```

## Uso

Para iniciar a aplicação, utilize o comando:
```
ng serve
```
A aplicação estará disponível em `http://localhost:4200`.

## Contribuição

Contribuições são bem-vindas! Sinta-se à vontade para abrir issues ou pull requests.

## Licença

Este projeto está licenciado sob a MIT License. Veja o arquivo LICENSE para mais detalhes.