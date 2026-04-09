import { Injectable } from '@angular/core';
import { ApiService } from '.';
import { Turma } from '../models';
import { Observable } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class TurmaService {

  constructor(private api: ApiService) { }

  loadAll(params: any){
    return this.api.get('/Apartamento/get', params);
  
  }

  ocupados(params: any){
    return this.api.get('/Apartamento/ocupados', params);
  
  }

  livres(params: any){
    return this.api.get('/Apartamento/livres', params);
  
  }

  filtro(params: any){
    return this.api.get('/Apartamento/get-with-pagination', params);
  
  }
  filtroSituacao(params: any){
    return this.api.get("/Apartamento/filtroSituacao?situacao=" + params);
  
  }
  turmaAnoLectivo(formContent: any){
    return this.api.get('/Turma/TurmaAnoLectivo', formContent);
  }
  apartamentoStatus(formContent: any){
    return this.api.get('/Apartamento/QuartoStatus', formContent);
  }
  create(formContent: any){
    return this.api.post('/Apartamento/Add', formContent);
  }

  listaConselhoTurma(formContent: any){
    return this.api.get(`/Turma/ListaConselhoTurma/${formContent}`);
  }

  apagarConselhoTurma(formContent: any){
    return this.api.delete('/Turma/apagarConselho',formContent);
  }

  addTurmaComissao(formContent: any){
    return this.api.post('/Turma/AddTurmaComissao', formContent);
  }

  trocarAlunoTurma(formContent: any){
    return this.api.post('/Turma/trocarAlunoTurma', formContent);
  }
  transitar(formContent: any){
    return this.api.post('/Turma/transitarAlunoClasse', formContent);
  }

  update(formContent: any){
    return this.api.actualizar('/Apartamento/Update', formContent);
  }

  loadById(id: any) {
    return this.api.get(`/Apartamento/${id}`);
  }

  /* BuscaActividadeSecPorIdPrimaria(id: any): Observable<Turma[]> {
    return this.api.get<Turma[]>('/Turma').pipe(
      tap(heroes => console.log('Actividade Secundaria carregado com sucesso')),
        map((actividadeSecundaria: Turma[]) => actividadeSecundaria.filter(c => c.IdTurma = id))
    );
  } */
}
