import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'personSearch'
})
export class PersonSearchPipe implements PipeTransform {

  transform(value: unknown, ...args: unknown[]): unknown {
    return null;
  }

}
