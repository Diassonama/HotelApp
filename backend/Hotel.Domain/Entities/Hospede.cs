// Hotel.Domain/Entities/Hospede.cs
using Hotel.Domain.ValueObjects;

namespace Hotel.Domain.Entities
{
    public class Hospede : BaseEntity
    {
        public string Nome { get; private set; }
        public string Sobrenome { get; private set; }
        public Cpf Cpf { get; private set; }
        public Email Email { get; private set; }
        public Telefone? Telefone { get; private set; }
        public DateTime DataNascimento { get; private set; }
        public string? Endereco { get; private set; }
        public string? Cidade { get; private set; }
        public string? Estado { get; private set; }
        public string? Cep { get; private set; }
        public string? Observacoes { get; private set; }

        // Navigation properties
        public virtual ICollection<Reserva> Reservas { get; private set; } = new List<Reserva>();
        public virtual ICollection<Checkin> Checkins { get; private set; } = new List<Checkin>();

        protected Hospede() { } // Para EF Core

        public Hospede(string nome, string sobrenome, Cpf cpf, Email email, DateTime dataNascimento)
        {
            if (string.IsNullOrWhiteSpace(nome))
                throw new ArgumentException("Nome é obrigatório", nameof(nome));

            if (string.IsNullOrWhiteSpace(sobrenome))
                throw new ArgumentException("Sobrenome é obrigatório", nameof(sobrenome));

            if (dataNascimento >= DateTime.Today)
                throw new ArgumentException("Data de nascimento deve ser anterior à data atual", nameof(dataNascimento));

            Nome = nome;
            Sobrenome = sobrenome;
            Cpf = cpf;
            Email = email;
            DataNascimento = dataNascimento;
        }

        public void AtualizarDadosPessoais(string nome, string sobrenome, Email email, DateTime dataNascimento)
        {
            if (string.IsNullOrWhiteSpace(nome))
                throw new ArgumentException("Nome é obrigatório", nameof(nome));

            if (string.IsNullOrWhiteSpace(sobrenome))
                throw new ArgumentException("Sobrenome é obrigatório", nameof(sobrenome));

            Nome = nome;
            Sobrenome = sobrenome;
            Email = email;
            DataNascimento = dataNascimento;
            SetUpdatedAt();
        }

        public void AtualizarTelefone(Telefone? telefone)
        {
            Telefone = telefone;
            SetUpdatedAt();
        }

        public void AtualizarEndereco(string endereco, string cidade, string estado, string cep)
        {
            Endereco = endereco;
            Cidade = cidade;
            Estado = estado;
            Cep = cep;
            SetUpdatedAt();
        }

        public void AdicionarObservacao(string observacao)
        {
            Observacoes = observacao;
            SetUpdatedAt();
        }

        public string NomeCompleto => $"{Nome} {Sobrenome}";

        public int Idade => DateTime.Today.Year - DataNascimento.Year -
                           (DateTime.Today.DayOfYear < DataNascimento.DayOfYear ? 1 : 0);
    }
}
