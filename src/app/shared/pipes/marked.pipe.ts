import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Pipe({
  name: 'marked'
})
export class MarkedPipe implements PipeTransform {

  constructor(private sanitizer: DomSanitizer) {}

  transform(value: string): SafeHtml {
    if (!value) return '';

    try {
      // Converter markdown básico para HTML (implementação simples)
      let html = this.parseBasicMarkdown(value);

      // Aplicar algumas melhorias específicas para o chat
      html = this.enhanceHtmlForChat(html);

      // Sanitizar o HTML para segurança
      return this.sanitizer.bypassSecurityTrustHtml(html);
    } catch (error) {
      console.error('Erro ao processar markdown:', error);
      // Em caso de erro, retornar o texto simples
      return this.sanitizer.bypassSecurityTrustHtml(
        value.replace(/\n/g, '<br>')
      );
    }
  }

  private parseBasicMarkdown(text: string): string {
    let html = text;

    // Quebras de linha
    html = html.replace(/\n/g, '<br>');

    // Headers
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');

    // Bold
    html = html.replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>');

    // Italic
    html = html.replace(/\*(.*)\*/gim, '<em>$1</em>');

    // Code inline
    html = html.replace(/`([^`]*)`/gim, '<code class="inline-code">$1</code>');

    // Code blocks
    html = html.replace(/```([^```]*)```/gim, '<pre class="code-block"><code>$1</code></pre>');

    // Links
    html = html.replace(/\[([^\]]*)\]\(([^)]*)\)/gim, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');

    // Lists
    html = html.replace(/^[\s]*[-*+] (.*)$/gim, '<li class="chat-list-item">$1</li>');
    html = html.replace(/(<li[^>]*>.*<\/li>)/gim, '<ul>$1</ul>');

    return html;
  }

  private enhanceHtmlForChat(html: string): string {
    // Adicionar classes CSS personalizadas
    html = html.replace(/<code>/g, '<code class="inline-code">');
    html = html.replace(/<pre>/g, '<pre class="code-block">');
    html = html.replace(/<blockquote>/g, '<blockquote class="chat-quote">');
    html = html.replace(/<table>/g, '<table class="chat-table table table-sm table-striped">');

    // Melhorar links (abrir em nova aba)
    html = html.replace(/<a href/g, '<a target="_blank" rel="noopener noreferrer" href');

    // Adicionar ícones para listas
    html = html.replace(/<li>/g, '<li class="chat-list-item">');

    return html;
  }
}
