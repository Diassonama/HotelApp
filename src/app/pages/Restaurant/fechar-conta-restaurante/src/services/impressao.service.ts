export class ImpressaoService {
    constructor() {}

    gerarFatura(conta: any): string {
        // Logic to generate invoice details from the account
        const invoiceDetails = `
            Fatura:
            Total: €${conta.total.toFixed(2)}
            Itens: ${conta.itens.map(item => `${item.nome} - €${item.preco.toFixed(2)}`).join(', ')}
        `;
        return invoiceDetails;
    }

    imprimirFatura(fatura: string): void {
        // Logic to print the invoice
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Fatura</title>
                </head>
                <body>
                    <pre>${fatura}</pre>
                </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    }
}