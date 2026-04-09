import { Injectable } from '@angular/core';
import { ApiService } from './api/api.service';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';


export interface Cliente {
  id: number;
  nome: string;
  email: string;
  telefone: string;
  documento: string;
  tipoDocumento: 'cpf' | 'cnpj' | 'passaporte';
  endereco?: string;
  quarto?: string;
  checkIn?: Date;
  checkOut?: Date;
  status: 'hospedado' | 'check-out' | 'reserva';
  observacoes?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ClienteService {
  private clientes: Cliente[] = [
    {
      id: 1,
      nome: 'João Silva Santos',
      email: 'joao.silva@email.com',
      telefone: '+351 91 123 4567',
      documento: '123456789',
      tipoDocumento: 'cpf',
      endereco: 'Rua das Flores, 123 - Lisboa',
      quarto: '205',
      checkIn: new Date('2024-08-01'),
      checkOut: new Date('2024-08-10'),
      status: 'hospedado',
      observacoes: 'Cliente VIP'
    },
    {
      id: 2,
      nome: 'Maria Santos Costa',
      email: 'maria.costa@email.com',
      telefone: '+351 91 987 6543',
      documento: '987654321',
      tipoDocumento: 'cpf',
      quarto: '310',
      checkIn: new Date('2024-08-03'),
      checkOut: new Date('2024-08-15'),
      status: 'hospedado'
    },
    {
      id: 3,
      nome: 'Carlos Oliveira Ltd',
      email: 'carlos@empresa.com',
      telefone: '+351 21 555 0123',
      documento: '12345678000195',
      tipoDocumento: 'cnpj',
      endereco: 'Av. da Liberdade, 500 - Lisboa',
      quarto: '450',
      checkIn: new Date('2024-08-02'),
      checkOut: new Date('2024-08-12'),
      status: 'hospedado',
      observacoes: 'Empresa - Emitir nota fiscal'
    },
    {
      id: 4,
      nome: 'Ana Patricia Souza',
      email: 'ana.souza@email.com',
      telefone: '+351 91 456 7890',
      documento: 'P123456789',
      tipoDocumento: 'passaporte',
      quarto: '120',
      checkIn: new Date('2024-07-28'),
      checkOut: new Date('2024-08-08'),
      status: 'check-out'
    },
    {
      id: 5,
      nome: 'Roberto Lima Silva',
      email: 'roberto.lima@email.com',
      telefone: '+351 91 789 0123',
      documento: '456789123',
      tipoDocumento: 'cpf',
      quarto: '350',
      checkIn: new Date('2024-08-05'),
      checkOut: new Date('2024-08-20'),
      status: 'hospedado'
    }
  ];

  constructor(private api: ApiService) { }

  getClientes(): Observable<Cliente[]> {
    return of([...this.clientes]).pipe(delay(300));
  }

  getClientesHospedados(): Observable<Cliente[]> {
    const hospedados = this.clientes.filter(cliente => cliente.status === 'hospedado');
    return of([...hospedados]).pipe(delay(200));
  }

  getClientePorId(id: number): Observable<Cliente | null> {
    const cliente = this.clientes.find(c => c.id === id);
    return of(cliente || null).pipe(delay(200));
  }

  buscarClientePorQuarto(quarto: string): Observable<Cliente | null> {
    const cliente = this.clientes.find(c => c.quarto === quarto && c.status === 'hospedado');
    return of(cliente || null).pipe(delay(200));
  }

  buscarClientesPorNome(nome: string): Observable<Cliente[]> {
    const nomeNormalizado = nome.toLowerCase().trim();
    const clientesFiltrados = this.clientes.filter(cliente =>
      cliente.nome.toLowerCase().includes(nomeNormalizado)
    );
    return of([...clientesFiltrados]).pipe(delay(300));
  }

  loadAll(params: any){
    return this.api.get('/Cliente', params);
  }

  filtro(params: any){
    return this.api.get('/Cliente/get-with-pagination', params);
  }

  create(formContent: any){
    return this.api.post('/Cliente', formContent);
  }

/*   update(id:any, formContent: any){
    return this.api.update('/Bairro', id, formContent);
  } */
  update(formContent: any){
    return this.api.actualizar('/Cliente', formContent);
  }

  loadById(id: any) {
    return this.api.get(`/Cliente/${id}`);
  }

  delete(id: any) {
    return this.api.apagar('/Cliente' , id);
  }
}
