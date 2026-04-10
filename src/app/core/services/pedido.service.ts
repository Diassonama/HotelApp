import { Injectable } from '@angular/core';
import { ApiService } from './api/api.service';

@Injectable({
  providedIn: 'root'
})
export class PedidoService {

  constructor(private api: ApiService) { }

  create(formContent: any) {
    return this.api.post('/Pedido', formContent);
  }

  loadById(id: number) {
    return this.api.get(`/Pedido/${id}`);
  }

  loadByCheckin(checkinId: number) {
    return this.api.get(`/Pedido/checkin/${checkinId}`);
  }

  adicionarItem(pedidoId: number, item: any) {
    return this.api.post(`/Pedido/${pedidoId}/itens`, item);
  }

  atualizarQuantidade(pedidoId: number, body: any) {
    return this.api.actualizar(`/Pedido/${pedidoId}/itens/quantidade`, body);
  }

  confirmarPagamento(pedidoId: number, body?: any) {
    return this.api.actualizar(`/Pedido/${pedidoId}/confirmar-pagamento`, body || {});
  }

  cancelar(pedidoId: number) {
    return this.api.actualizar(`/Pedido/${pedidoId}/cancelar`, {});
  }

  estornar(pedidoId: number, motivo: string) {
    return this.api.actualizar(`/Pedido/${pedidoId}/estornar`, { motivo });
  }
}
