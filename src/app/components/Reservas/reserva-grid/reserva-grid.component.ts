import { Component, OnInit } from '@angular/core';
import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { ReservaService } from '@service/index';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Reservation, Room } from '@core/models';

/* interface Reservation {
  customer: string;
  startDate: number;
  endDate: number;
}

interface Room {
  name: string;
  reservations: Reservation[];
} */
interface Reserva {
  id: number;
  quarto: string;
  hospede: string;
  inicio: Date;
  fim: Date;
  inicioDia?: number;
  fimDia?: number;
}

@Component({
  selector: 'app-reserva-grid',
  templateUrl: './reserva-grid.component.html',
  styleUrls: ['./reserva-grid.component.scss']
})
export class ReservaGridComponent implements OnInit {

  diasDoMes: number[] = [];
  departamentos: string[] = [];
 // reservas: any[] = [];
  reservaForm: FormGroup;

  constructor(private reservaService: ReservaService, private fb: FormBuilder) {
    this.reservaForm = this.fb.group({
      name: ['', Validators.required],
      startTime: ['', Validators.required],
      endTime: ['', Validators.required],
      description: ['', Validators.required],
      departmentName: ['', Validators.required]
    });
  }

  /* ngOnInit(): void {
    this.carregarDados();
  }

  carregarDados() {
    const dataAtual = new Date();
    const mes = dataAtual.getMonth();
    const ano = dataAtual.getFullYear();
    const diasNoMes = new Date(ano, mes + 1, 0).getDate();
    this.diasDoMes = Array.from({ length: diasNoMes }, (_, i) => i + 1);

    this.reservasService.getReservas().subscribe(data => {
      this.reservas = data;
      this.departamentos = [...new Set(data.map((res: any) => res.DepartmentName))];
    });
  }

  adicionarReserva() {
    if (this.reservaForm.valid) {
      this.reservasService.adicionarReserva(this.reservaForm.value);
      this.reservaForm.reset();
    }
  }

  removerReserva(id: number) {
    this.reservasService.removerReserva(id);
  }

  onDrop(event: CdkDragDrop<any[]>) {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      transferArrayItem(event.previousContainer.data, event.container.data, event.previousIndex, event.currentIndex);
    }
  } */







  currentMonth = new Date().getMonth() + 1;
  currentYear = new Date().getFullYear();
  daysInMonth = 31;
  //rooms: { name: string, reservations: Reservation[] }[] = [];
 //rooms: Array<{ name: string; reservations: Reservation[] }> = [];

  rooms : Room[] = [];




  filteredRooms: Array<{ name: string; reservations: Reservation[] }> = [];

  searchQuery = '';

 // constructor(private reservaService: ReservationService) {}

 /* ngOnInit() {
  //  this.updateDaysInMonth();
  //  this.loadReservations();
    this.filtrarReservasPorMes();
  } */

/*   updateDaysInMonth() {
    this.daysInMonth = new Date(this.currentYear, this.currentMonth, 0).getDate();
  } */

/*   loadReservations() {
    const reservations = this.reservaService.getReservations(this.currentMonth, this.currentYear);
   // const roomNames = [...new Set(reservations.map(r => r.room))];
    const roomNames: string[] = [...new Set(reservations.map(r => r.room))];


    this.rooms = roomNames.map(room => ({
      name: room,
      reservations: reservations
        .filter(r => r.room === room)
        .map(r => ({
          ...r,
          guestName: r.guestName || 'Desconhecido' // Garante que o guestName esteja presente
        }))
    }));


    this.applyFilter();
  } */

/*   loadReservations() {
    const reservations: Reservation[] = this.reservaService.getReservations(this.currentMonth, this.currentYear);
    const roomNames: string[] = [...new Set(reservations.map(r => r.room))];

    this.rooms = roomNames.map(room => ({
      name: room,
      reservations: reservations
        .filter(r => r.room === room)
        .map(r => ({
          ...r,
          guestName: r.guestName || 'Sem Nome'
        }))
    }));

    this.applyFilter();
  } */


/*   applyFilter() {
    this.filteredRooms = this.rooms.filter(room =>
      room.name.toLowerCase().includes(this.searchQuery.toLowerCase())
    );
  } */

/*   changeMonth(increment: number) {
    this.currentMonth += increment;
    if (this.currentMonth > 12) { this.currentMonth = 1; this.currentYear++; }
    else if (this.currentMonth < 1) { this.currentMonth = 12; this.currentYear--; }
    this.updateDaysInMonth();
    this.loadReservations();
  } */



/*

  hoje = new Date();
  mesAtual = this.hoje.getMonth();
  anoAtual = this.hoje.getFullYear();
  meses = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

  ngOnInit() {
      this.filtrarReservasPorMes();
    }

  get dias() {
    console.log(this.mesAtual);
    console.log(this.reservas);

    return Array.from({ length: new Date(this.anoAtual, this.mesAtual + 1, 0).getDate() }, (_, i) => i + 1);
  }




  quartos = [' 101', ' 102', ' 103', ' 104', ' 105', ' 106', ' 107', ' 108'];
  reservas: Reserva[] = [
    { id: 1, quarto: ' 101', hospede: 'João Silva', inicio: new Date(this.anoAtual, this.mesAtual, 2), fim: new Date(this.anoAtual, this.mesAtual, 5) },
   { id: 2, quarto: ' 102', hospede: 'Domingos', inicio: new Date(this.anoAtual, this.mesAtual, 10), fim: new Date(this.anoAtual, this.mesAtual, 14) },
  { id: 3, quarto: ' 103', hospede: 'Helder', inicio: new Date(this.anoAtual, this.mesAtual, 15), fim: new Date(this.anoAtual, this.mesAtual, 20) },
  { id: 4, quarto: ' 104', hospede: 'Carlinho', inicio: new Date(this.anoAtual, this.mesAtual, 5), fim: new Date(this.anoAtual, this.mesAtual, 8) }
];

  todasReservas: Reserva[] = [
    { id: 1, quarto: ' 101', hospede: 'João Silva', inicio: new Date(this.anoAtual, this.mesAtual, 2), fim: new Date(this.anoAtual, this.mesAtual, 5) },
  { id: 2, quarto: ' 102', hospede: 'Domingos', inicio: new Date(this.anoAtual, this.mesAtual, 10), fim: new Date(this.anoAtual, this.mesAtual, 14) },
  { id: 3, quarto: ' 103', hospede: 'Helder', inicio: new Date(this.anoAtual, this.mesAtual, 15), fim: new Date(this.anoAtual, this.mesAtual, 20) },
  { id: 4, quarto: ' 104', hospede: 'Carlinho', inicio: new Date(this.anoAtual, this.mesAtual, 5), fim: new Date(this.anoAtual, this.mesAtual, 8) }
];



  mudarMes(offset: number) {
    this.mesAtual += offset;
    if (this.mesAtual < 0) {
      this.mesAtual = 11;
      this.anoAtual--;
    } else if (this.mesAtual > 11) {
      this.mesAtual = 0;
      this.anoAtual++;
    }
    this.filtrarReservasPorMes();
  }


  filtrarReservasPorMes() {
    this.reservas = this.todasReservas.filter(reserva =>
      reserva.inicio.getMonth() === this.mesAtual && reserva.inicio.getFullYear() === this.anoAtual
    );
    console.log(this.reservas);

  }


  drop(event: CdkDragDrop<Reserva[]>, dia: number, quarto: string) {
    const reserva = event.item.data;
    reserva.inicio = new Date(this.anoAtual, this.mesAtual, dia);
    reserva.fim = new Date(this.anoAtual, this.mesAtual, dia + (reserva.fim.getDate() - reserva.inicio.getDate()));
    reserva.quarto = quarto;
  }

  adicionarReserva() {
    const novaReserva: Reserva = { id: this.reservas.length + 1, quarto: this.quartos[0], hospede: 'Novo Hóspede', inicio: new Date(this.anoAtual, this.mesAtual, 1), fim: new Date(this.anoAtual, this.mesAtual, 3) };
    this.reservas.push(novaReserva);
  }

  removerReserva(id: number) {
    this.reservas = this.reservas.filter(reserva => reserva.id !== id);
  }
 */


  hoje = new Date();
  mesAtual = this.hoje.getMonth();
  anoAtual = this.hoje.getFullYear();

  meses = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];

  quartos = [' 101', ' 102', ' 103', ' 104', ' 105'];


  reservas: Reserva[] = [
    { id: 1, quarto: ' 101', hospede: 'João Silva', inicio: new Date(2025, 1, 2), fim: new Date(2025, 1, 5) },
    { id: 2, quarto: ' 102', hospede: 'Domingos António', inicio: new Date(2025, 1, 10), fim: new Date(2025, 1, 14) },
    { id: 3, quarto: ' 103', hospede: 'Helder Kiala', inicio: new Date(2025, 2, 15), fim: new Date(2025, 2, 20) },
    { id: 4, quarto: ' 104', hospede: 'Carlinho Sala', inicio: new Date(2025, 1, 5), fim: new Date(2025, 1, 8) },

    { id: 5, quarto: ' 101', hospede: 'Diassonama António', inicio: new Date(2025, 1, 13), fim: new Date(2025, 1, 17) },
    { id: 6, quarto: ' 102', hospede: 'Francisco António', inicio: new Date(2025, 1, 22), fim: new Date(2025, 1, 26) },
    { id: 7, quarto: ' 103', hospede: 'Junior Diassonama', inicio: new Date(2025, 2, 2), fim: new Date(2025, 2, 10) },
    { id: 9, quarto: ' 103', hospede: 'Junior Diassonama', inicio: new Date(2025, 2, 22), fim: new Date(2025, 2, 31) },

    { id: 8, quarto: ' 104', hospede: 'Wilson Diassonama', inicio: new Date(2025, 2, 15), fim: new Date(2025, 2, 17) }



  ];
  todasReservas: Reserva[] = [
    { id: 1, quarto: ' 101', hospede: 'João Silva', inicio: new Date(2025, 1, 2), fim: new Date(2025, 1, 5) },
    { id: 2, quarto: ' 102', hospede: 'Domingos António', inicio: new Date(2025, 1, 10), fim: new Date(2025, 1, 14) },
    { id: 3, quarto: ' 103', hospede: 'Helder Kiala', inicio: new Date(2025, 2, 15), fim: new Date(2025, 2, 20) },
    { id: 4, quarto: ' 104', hospede: 'Carlinho Sala' , inicio: new Date(2025, 1, 5), fim: new Date(2025, 1, 8) },
    { id: 5, quarto: ' 101', hospede: 'Diassonama António', inicio: new Date(2025, 1, 13), fim: new Date(2025, 1, 17) },
    { id: 6, quarto: ' 102', hospede: 'Francisco António', inicio: new Date(2025, 1, 22), fim: new Date(2025, 1, 26) },
    { id: 7, quarto: ' 103', hospede: 'Junior Diassonama', inicio: new Date(2025, 2, 2), fim: new Date(2025, 2, 10) },
    { id: 9, quarto: ' 103', hospede: 'Junior Diassonama', inicio: new Date(2025, 2, 22), fim: new Date(2025, 2, 31) },

    { id: 8, quarto: ' 104', hospede: 'Wilson Diassonama', inicio: new Date(2025, 2, 15), fim: new Date(2025, 2, 17) }

  ];


  //reservas: Reserva[] = [];

  ngOnInit() {
    this.atualizarDias();
    this.filtrarReservasPorMes();
  }
  calcularDiaCentral(inicio: number, fim: number): number {
    return Math.floor((inicio + fim) / 2);
  }

  get dias(): number[] {
    return Array.from({ length: new Date(this.anoAtual, this.mesAtual + 1, 0).getDate() }, (_, i) => i + 1);
  }

  atualizarDias() {
    const ultimoDia = new Date(this.anoAtual, this.mesAtual + 1, 0).getDate();
    this.reservas.forEach(reserva => {
      reserva.inicioDia = reserva.inicio.getDate();
      reserva.fimDia = reserva.fim.getDate();
    });
  }

  filtrarReservasPorMes() {
    console.log("Filtrando reservas para:", this.mesAtual + 1, "/", this.anoAtual);

    this.reservas = this.todasReservas
      .filter(reserva => {
        const mesReserva = reserva.inicio.getMonth();
        const anoReserva = reserva.inicio.getFullYear();
        return mesReserva === this.mesAtual && anoReserva === this.anoAtual;
      })
      .map(reserva => ({
        ...reserva,
        inicioDia: reserva.inicio.getDate(),
        fimDia: reserva.fim.getDate()
      }));

    console.log("Reservas filtradas:", this.reservas);
  }


  mudarMes(offset: number) {
    this.mesAtual += offset;
    if (this.mesAtual < 0) {
      this.mesAtual = 11;
      this.anoAtual--;
    } else if (this.mesAtual > 11) {
      this.mesAtual = 0;
      this.anoAtual++;
    }
    this.filtrarReservasPorMes();
  }

  drop(event: CdkDragDrop<Reserva[]>, dia: number, quarto: string) {
    const reserva = event.item.data;
    const duracao = reserva.fimDia! - reserva.inicioDia!;

    reserva.inicio = new Date(this.anoAtual, this.mesAtual, dia);
    reserva.fim = new Date(this.anoAtual, this.mesAtual, dia + duracao);

    reserva.inicioDia = dia;
    reserva.fimDia = dia + duracao;
  }

  adicionarReserva() {
    const novaReserva: Reserva = {
      id: this.reservas.length + 1,
      quarto: this.quartos[0],
      hospede: 'Novo Hóspede',
      inicio: new Date(this.anoAtual, this.mesAtual, 1),
      fim: new Date(this.anoAtual, this.mesAtual, 3),
      inicioDia: 1,
      fimDia: 3
    };

    const novasReservas2: Reserva[] = [];

    for (let i = 0; i < 5; i++) {
      const novaReserva: Reserva = {
        id: this.reservas.length + i + 1,
        quarto: this.quartos[i % this.quartos.length], // distribui entre os quartos disponíveis
        hospede: `Hóspede ${i + 1}`,
        inicio: new Date(this.anoAtual, this.mesAtual, 1 + i * 2),
        fim: new Date(this.anoAtual, this.mesAtual, 2 + i * 2),
        inicioDia: 1 + i * 2,
        fimDia: 2 + i * 2
      };


    this.reservas.push(novaReserva);
  }
}

  removerReserva(id: number) {
    this.reservas = this.reservas.filter(reserva => reserva.id !== id);
  }


}

