import { Injectable } from '@angular/core';
import { ApiService } from './api/api.service';
import { DashboardMetrics, OccupancyData, RevenueData, WeeklyData } from '../models';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  private baseUrl = '/Dashboard';
  constructor(private api: ApiService) { }

    loadAll(params: any){
      return this.api.get('/Dashboard', params);
      // return this.api.get('/employeeCards.json', params);
    }

     listaApartamentos(params: any){
      return this.api.get('/Dashboard/apartamentos-ocupados', params);
      // return this.api.get('/employeeCards.json', params);
    }

      // Métricas principais para os cards
  getDashboardMetrics(): Observable<DashboardMetrics> {
    return this.api.get<any>(`${this.baseUrl}/metrics`).pipe(
      map(data => {
        const metrics: any = {};
        data.forEach((item: any) => {
          metrics[item.metric] = item.valor;
        });
        return metrics as DashboardMetrics;
      })
    );
  }

  // Dados para gráfico de ocupação (doughnut)
  getOccupancyData(): Observable<OccupancyData[]> {
    return this.api.get<OccupancyData>(`${this.baseUrl}/occupancy`);
  }

  // Dados para gráfico semanal (bar chart)
  getWeeklyData(): Observable<WeeklyData[]> {
    return this.api.get<WeeklyData>(`${this.baseUrl}/weekly`);
  }

  // Dados para gráfico de receita (line chart)
  getRevenueData(): Observable<RevenueData[]> {
    return this.api.get<RevenueData>(`${this.baseUrl}/revenue`);
  }

  // Reservas próximas para lista
  getUpcomingReservations(): Observable<any[]> {
    return this.api.get<any[]>(`${this.baseUrl}/upcoming-reservations`);
  }


    create(formContent: any){
      return this.api.post('/Dashboard', formContent);
    }

    update(formContent: any){
      return this.api.actualizar('/Dashboard', formContent);
    }

    loadById(id: any) {
      return this.api.get(`/Dashboard/${id}`);
    }
    delete(id: any) {
      return this.api.apagar('/Dashboard' , id);
    }
  }
