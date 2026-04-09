import { Component, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

interface ExampleData {
  id: number;
  nome: string;
  email: string;
  departamento: string;
  cargo: string;
  status: string;
}

@Component({
  selector: 'app-example-table',
  templateUrl: './example-table.component.html',
  styleUrls: ['./example-table.component.scss']
})
export class ExampleTableComponent implements OnInit {
  mockData: ExampleData[] = [];
  
  columns = [
    { name: 'id', label: '#', sortable: true },
    { name: 'nome', label: 'Nome', sortable: true },
    { name: 'email', label: 'E-mail', sortable: true },
    { name: 'departamento', label: 'Departamento', sortable: true },
    { name: 'cargo', label: 'Cargo', sortable: true },
    { name: 'status', label: 'Status', sortable: true }
  ];

  constructor(private snackBar: MatSnackBar) {}

  ngOnInit() {
    this.mockData = this.generateMockData();
  }

  private generateMockData(): ExampleData[] {
    const departments = ['TI', 'RH', 'Financeiro', 'Marketing', 'Vendas'];
    const positions = ['Analista', 'Gerente', 'Coordenador', 'Assistente', 'Diretor'];
    const status = ['Ativo', 'Inativo', 'Férias', 'Licença'];
    
    return Array.from({ length: 20 }, (_, index) => ({
      id: index + 1,
      nome: `Funcionário ${index + 1}`,
      email: `funcionario${index + 1}@empresa.com`,
      departamento: departments[Math.floor(Math.random() * departments.length)],
      cargo: positions[Math.floor(Math.random() * positions.length)],
      status: status[Math.floor(Math.random() * status.length)]
    }));
  }

  onAdd() {
    this.showMessage('Clicou em Adicionar');
  }

  onEdit(row: ExampleData) {
    this.showMessage(`Editando: ${row.nome}`);
  }

  onDelete(row: ExampleData) {
    this.showMessage(`Excluindo: ${row.nome}`);
  }

  private showMessage(message: string) {
    this.snackBar.open(message, 'Fechar', {
      duration: 3000,
      horizontalPosition: 'end',
      verticalPosition: 'top'
    });
  }
}
