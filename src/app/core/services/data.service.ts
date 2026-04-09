import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DataService{
  private dataSource = new BehaviorSubject<any>(this.loadFromStorage());
  dadosAtualizados = this.dataSource.asObservable();
  private dataKey = 'appData';
  enviarDados(dados: any) {
    console.log(dados);

    this.dataSource.next(dados);
    this.saveToStorage(dados);
  }
  private saveToStorage(dados: any) {
    localStorage.setItem(this.dataKey, JSON.stringify(dados));
  }

  private loadFromStorage() {
    const savedData = localStorage.getItem(this.dataKey);
    return savedData ? JSON.parse(savedData) : {}; // Retorna dados ou objeto vazio
  }
}
