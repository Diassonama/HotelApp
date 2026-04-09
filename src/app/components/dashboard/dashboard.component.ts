import { Component, OnInit, AfterViewInit } from '@angular/core';
import { DashboardService } from 'app/core/services';
import { Publico } from 'app/shared/publico';
import { Chart, registerables } from 'chart.js';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, AfterViewInit {

  // Expor Math para uso no template
  Math = Math;
  today = new Date();

  chart: any;
  revenueChart: any;
  occupancyChart: any;
  checkinHoje: any;
  checkoutHoje: any;
  ocupacaoHoje: any;
  receitaHoje: any;
  occupancyData: any[] = []; // Dados de ocupação da base de dados
  weeklyData: any[] = []; // Dados semanais da base de dados

  // Dados da tabela
  reservations: any[] = [];

  // Propriedades para paginação
  currentPage: number = 1;
  itemsPerPage: number = 5;
  totalItems: number = 0;
  paginatedReservations: any[] = [];
  totalPages: number = 0;

  constructor(private dashboardService: DashboardService, private publico: Publico) {
    Chart.register(...registerables);
  }

  ngOnInit(): void {
    console.log('Dashboard component loaded');

    this.publico.verificaLincenca();
   // this.param();
    this.dashboardService.listaApartamentos({}).subscribe(metrics => {
      console.log('Dashboard lista:', metrics);
      this.reservations = metrics; // Atualiza a tabela com os dados recebidos
      this.totalItems = this.reservations.length;
      this.updatePagination();
    }, error => {
      console.error('Error loading dashboard metrics:', error);
    });

     this.dashboardService.getRevenueData().subscribe(data => {
      console.log('Revenue data:', data);
    }, error => {
      console.error('Error loading revenue data:', error);
    });

    this.dashboardService.getDashboardMetrics ().subscribe(metrics => {
      console.log('Dashboard metrics:', metrics);
      this.checkinHoje = metrics.checkins_hoje;
      this.checkoutHoje = metrics.checkouts_hoje;
      this.ocupacaoHoje = metrics.ocupacao_atual;
      this.receitaHoje = metrics.receita_mes;
    }, error => {
      console.error('Error loading dashboard metrics:', error);
    });
  }

  ngAfterViewInit(): void {
    this.createOccupancyChart();
    this.createRevenueChart();
    this.createMonthlyChart();
  }

  createOccupancyChart() {
    this.dashboardService.getOccupancyData().subscribe(data => {
      console.log('Occupancy data for chart:', data);

      // Armazenar os dados para uso no template
      this.occupancyData = data;

      const ctx = document.getElementById('occupancyChart') as HTMLCanvasElement;

      // Extrair labels, valores e cores dos dados
      const labels = data.map(item => item.label);
      const values = data.map(item => item.valor);
      const colors = data.map(item => item.cor);      this.occupancyChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: labels,
          datasets: [{
            data: values,
            backgroundColor: colors,
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: {
              display: true,
              labels: {
                color: '#2d3748',
                font: {
                  weight: 'bold',
                  size: 14
                }
              }
            },
            tooltip: {
              bodyColor: '#2d3748',
              titleColor: '#2d3748',
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              borderColor: '#2d3748',
              borderWidth: 1,
              callbacks: {
                label: function(context: any) {
                  const dataIndex = context.dataIndex;
                  const dataset = context.dataset;
                  const currentValue = dataset.data[dataIndex];
                  const percentage = data[dataIndex].percentual;
                  return `${context.label}: ${currentValue} (${percentage}%)`;
                }
              }
            }
          }
        }
      });
    }, error => {
      console.error('Error loading occupancy data for chart:', error);

      // Fallback para dados estáticos em caso de erro
      const ctx = document.getElementById('occupancyChart') as HTMLCanvasElement;
      this.occupancyChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: ['Ocupados', 'Disponíveis'],
          datasets: [{
            data: [78, 22],
            backgroundColor: ['#28a745', '#e9ecef'],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: {
              display: true,
              labels: {
                color: '#2d3748',
                font: {
                  weight: 'bold',
                  size: 14
                }
              }
            },
            tooltip: {
              bodyColor: '#2d3748',
              titleColor: '#2d3748',
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              borderColor: '#2d3748',
              borderWidth: 1
            }
          }
        }
      });
    });
  }

/*   createRevenueChart() {
    const ctx = document.getElementById('revenueChart') as HTMLCanvasElement;
    this.revenueChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul'],
        datasets: [{
          label: 'Receita (€)',
          data: [8500, 9200, 7800, 10500, 11200, 12000, 12847],
          borderColor: '#007bff',
          backgroundColor: 'rgba(0, 123, 255, 0.1)',
          borderWidth: 2,
          fill: true,
          tension: 0.4
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            labels: {
              color: '#2d3748',
              font: {
                weight: 'bold',
                size: 14
              }
            }
          },
          tooltip: {
            bodyColor: '#2d3748',
            titleColor: '#2d3748',
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            borderColor: '#2d3748',
            borderWidth: 1
          }
        },
        scales: {
          x: {
            ticks: {
              color: '#2d3748',
              font: {
                weight: 'bold'
              }
            }
          },
          y: {
            beginAtZero: true,
            ticks: {
              color: '#2d3748',
              font: {
                weight: 'bold'
              }
            }
          }
        }
      }
    });
  } */

     createRevenueChart() {
    this.dashboardService.getRevenueData().subscribe(data => {
      const ctx = document.getElementById('revenueChart') as HTMLCanvasElement;
      this.revenueChart = new Chart(ctx, {
        type: 'line',
        data: {
          labels: data.map(item => item.label),
          datasets: [{
            label: 'Receita (€)',
            data: data.map(item => item.receita),
            borderColor: data[0]?.corLinha || '#007bff',
            backgroundColor: data[0]?.corFundo || 'rgba(0, 123, 255, 0.1)',
            borderWidth: 2,
            fill: true,
            tension: 0.4
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: {
              labels: {
                color: '#2d3748',
                font: {
                  weight: 'bold',
                  size: 14
                }
              }
            },
            tooltip: {
              bodyColor: '#2d3748',
              titleColor: '#2d3748',
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              borderColor: '#2d3748',
              borderWidth: 1,
              callbacks: {
                label: function(context: any) {
                  const item = data[context.dataIndex];
                  return `Receita: €${item.receita.toLocaleString()} (${item.totalCheckouts} check-outs)`;
                }
              }
            }
          },
          scales: {
            x: {
              ticks: {
                color: '#2d3748',
                font: {
                  weight: 'bold'
                }
              }
            },
            y: {
              beginAtZero: true,
              ticks: {
                color: '#2d3748',
                font: {
                  weight: 'bold'
                },
                callback: function(value: any) {
                  return '€' + value.toLocaleString();
                }
              }
            }
          }
        }
      });
    });
  }
  createMonthlyChart() {
    this.dashboardService.getWeeklyData().subscribe(data => {
      console.log('Weekly data for chart:', data);

      // Armazenar os dados para uso no template se necessário
      this.weeklyData = data;

      const ctx = document.getElementById('monthlyChart') as HTMLCanvasElement;

      // Ordenar dados por semanaOrdem para garantir ordem correta
      const sortedData = data.sort((a, b) => a.semanaOrdem - b.semanaOrdem);

      // Extrair labels e dados dos dados reais
      const labels = sortedData.map(item => item.semanaLabel);
      const checkinData = sortedData.map(item => item.totalCheckins);
      const checkoutData = sortedData.map(item => item.totalCheckouts);

      this.chart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: labels,
          datasets: [{
            label: 'Check-ins',
            data: checkinData,
            backgroundColor: '#28a745'
          }, {
            label: 'Check-outs',
            data: checkoutData,
            backgroundColor: '#dc3545'
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: {
              labels: {
                color: '#2d3748',
                font: {
                  weight: 'bold',
                  size: 14
                }
              }
            },
            tooltip: {
              bodyColor: '#2d3748',
              titleColor: '#2d3748',
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              borderColor: '#2d3748',
              borderWidth: 1,
              callbacks: {
                afterLabel: function(context: any) {
                  const dataIndex = context.dataIndex;
                  const weekItem = sortedData[dataIndex];
                  if (context.datasetIndex === 0) {
                    // Check-ins - mostrar receita de check-ins
                    return `Receita: Kz ${weekItem.receitaCheckins.toLocaleString()}`;
                  } else {
                    // Check-outs - mostrar receita de check-outs
                    return `Receita: Kz ${weekItem.receitaCheckouts.toLocaleString()}`;
                  }
                }
              }
            }
          },
          scales: {
            x: {
              ticks: {
                color: '#2d3748',
                font: {
                  weight: 'bold'
                }
              }
            },
            y: {
              beginAtZero: true,
              ticks: {
                color: '#2d3748',
                font: {
                  weight: 'bold'
                }
              }
            }
          }
        }
      });
    }, error => {
      console.error('Error loading weekly data for chart:', error);

      // Fallback para dados estáticos em caso de erro
      const ctx = document.getElementById('monthlyChart') as HTMLCanvasElement;
      this.chart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: ['Semana 1', 'Semana 2', 'Semana 3', 'Semana 4'],
          datasets: [{
            label: 'Check-ins',
            data: [25, 32, 28, 35],
            backgroundColor: '#28a745'
          }, {
            label: 'Check-outs',
            data: [20, 28, 25, 30],
            backgroundColor: '#dc3545'
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: {
              labels: {
                color: '#2d3748',
                font: {
                  weight: 'bold',
                  size: 14
                }
              }
            },
            tooltip: {
              bodyColor: '#2d3748',
              titleColor: '#2d3748',
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              borderColor: '#2d3748',
              borderWidth: 1
            }
          },
          scales: {
            x: {
              ticks: {
                color: '#2d3748',
                font: {
                  weight: 'bold'
                }
              }
            },
            y: {
              beginAtZero: true,
              ticks: {
                color: '#2d3748',
                font: {
                  weight: 'bold'
                }
              }
            }
          }
        }
      });
    });
  }

  getStatusClass(status: string): string {
    switch(status) {
      case 'Amanha': return 'badge-warning';
      case 'Hoje': return 'badge-success';
      case 'Check out Atrazado': return 'badge-secondary';
      default: return 'badge-primary';
    }
  }

  getOccupancyBadgeClass(label: string): string {
    // Classe base para badges de ocupação
    const lowerLabel = label.toLowerCase();
    if (lowerLabel.includes('ocupado') || lowerLabel.includes('reserved') || lowerLabel.includes('busy')) {
      return 'badge-success';
    } else if (lowerLabel.includes('disponível') || lowerLabel.includes('available') || lowerLabel.includes('free')) {
      return 'badge-light';
    } else {
      return 'badge-info';
    }
  }

  getTextColor(backgroundColor: string): string {
    // Função para determinar se o texto deve ser branco ou preto baseado na cor de fundo
    if (!backgroundColor) return '#000';

    // Remove # se presente
    const color = backgroundColor.replace('#', '');

    // Converte hex para RGB
    const r = parseInt(color.substr(0, 2), 16);
    const g = parseInt(color.substr(2, 2), 16);
    const b = parseInt(color.substr(4, 2), 16);

    // Calcula a luminância
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

    // Retorna branco para cores escuras e preto para cores claras
    return luminance > 0.5 ? '#000' : '#fff';
  }

  // Métodos para paginação
  updatePagination(): void {
    this.totalPages = Math.ceil(this.totalItems / this.itemsPerPage);
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedReservations = this.reservations.slice(startIndex, endIndex);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePagination();
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagination();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePagination();
    }
  }

  changeItemsPerPage(newItemsPerPage: number): void {
    this.itemsPerPage = newItemsPerPage;
    this.currentPage = 1; // Reset para primeira página
    this.updatePagination();
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxPagesToShow = 5;
    let startPage = Math.max(1, this.currentPage - Math.floor(maxPagesToShow / 2));
    let endPage = Math.min(this.totalPages, startPage + maxPagesToShow - 1);

    // Ajustar startPage se necessário
    if (endPage - startPage + 1 < maxPagesToShow) {
      startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    return pages;
  }

}
