import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { SerialService } from '../services';
import { map } from 'rxjs/operators';
import { CONSTS } from '@shared/const';

@Injectable({
  providedIn: 'root'
})
export class BlockGuard implements CanActivate {

  constructor(private serialService: SerialService,
    private route: Router) {this.prazo()}
    totalDays: number = 0;

  canActivate(): boolean {
     if ((this.totalDays)==0) {
     this.route.navigate(['/tela']);
     return false;
    } else {
      return true;
    }

}

  prazo(){
    this.serialService.loadAll({}).subscribe((data: any) =>{
      this.totalDays = 0 ; //data.contador;
      console.log(data.contador);

    })
  }

}
