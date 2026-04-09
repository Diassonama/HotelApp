// Hotel.Domain/Entities/Apartamento.cs
using Hotel.Domain.Enums;
using Hotel.Domain.ValueObjects;

namespace Hotel.Domain.Entities
{
    public class Apartamento : BaseEntity
    {
        public string Codigo { get; private set; }
        public TipoApartamento Tipo { get; private set; }
        public int Capacidade { get; private set; }
        public decimal ValorDiaria { get; private set; }
        public StatusApartamento Status { get; private set; }
        public StatusLimpeza StatusLimpeza { get; private set; }
        public string? Observacoes { get; private set; }
        public int Andar { get; private set; }
        public string? Descricao { get; private set; }

        // Navigation properties
        public virtual ICollection<Checkin> Checkins { get; private set; } = new List<Checkin>();
        public virtual ICollection<Reserva> Reservas { get; private set; } = new List<Reserva>();

        protected Apartamento() { } // Para EF Core

        public Apartamento(string codigo, TipoApartamento tipo, int capacidade, decimal valorDiaria, int andar, string? descricao = null)
        {
            if (string.IsNullOrWhiteSpace(codigo))
                throw new ArgumentException("Código do apartamento é obrigatório", nameof(codigo));

            if (capacidade <= 0)
                throw new ArgumentException("Capacidade deve ser maior que zero", nameof(capacidade));

            if (valorDiaria <= 0)
                throw new ArgumentException("Valor da diária deve ser maior que zero", nameof(valorDiaria));

            Codigo = codigo;
            Tipo = tipo;
            Capacidade = capacidade;
            ValorDiaria = valorDiaria;
            Andar = andar;
            Descricao = descricao;
            Status = StatusApartamento.Disponivel;
            StatusLimpeza = StatusLimpeza.Limpo;
        }

        public void AlterarStatus(StatusApartamento novoStatus)
        {
            Status = novoStatus;
            SetUpdatedAt();
        }

        public void AlterarStatusLimpeza(StatusLimpeza novoStatus)
        {
            StatusLimpeza = novoStatus;
            SetUpdatedAt();
        }

        public void AtualizarValorDiaria(decimal novoValor)
        {
            if (novoValor <= 0)
                throw new ArgumentException("Valor da diária deve ser maior que zero", nameof(novoValor));

            ValorDiaria = novoValor;
            SetUpdatedAt();
        }

        public void AdicionarObservacao(string observacao)
        {
            Observacoes = observacao;
            SetUpdatedAt();
        }

        public bool EstaDisponivel() => Status == StatusApartamento.Disponivel && StatusLimpeza == StatusLimpeza.Limpo;

        public bool EstaOcupado() => Status == StatusApartamento.Ocupado;

        public bool PrecisaLimpeza() => StatusLimpeza == StatusLimpeza.Sujo;
    }
}
