// Hotel.Domain/Entities/Usuario.cs
using Hotel.Domain.Enums;
using Hotel.Domain.ValueObjects;

namespace Hotel.Domain.Entities
{
    public class Usuario : BaseEntity
    {
        public string Nome { get; private set; }
        public Email Email { get; private set; }
        public string Login { get; private set; }
        public string SenhaHash { get; private set; }
        public TipoUsuario Tipo { get; private set; }
        public bool Ativo { get; private set; }
        public DateTime? UltimoLogin { get; private set; }

        // Navigation properties
        public virtual ICollection<Checkin> Checkins { get; private set; } = new List<Checkin>();
        public virtual ICollection<Pagamento> PagamentosProcessados { get; private set; } = new List<Pagamento>();

        protected Usuario() { } // Para EF Core

        public Usuario(string nome, Email email, string login, string senhaHash, TipoUsuario tipo)
        {
            if (string.IsNullOrWhiteSpace(nome))
                throw new ArgumentException("Nome é obrigatório", nameof(nome));

            if (string.IsNullOrWhiteSpace(login))
                throw new ArgumentException("Login é obrigatório", nameof(login));

            if (string.IsNullOrWhiteSpace(senhaHash))
                throw new ArgumentException("Senha é obrigatória", nameof(senhaHash));

            Nome = nome;
            Email = email;
            Login = login;
            SenhaHash = senhaHash;
            Tipo = tipo;
            Ativo = true;
        }

        public void Ativar()
        {
            Ativo = true;
            SetUpdatedAt();
        }

        public void Desativar()
        {
            Ativo = false;
            SetUpdatedAt();
        }

        public void AlterarSenha(string novaSenhaHash)
        {
            if (string.IsNullOrWhiteSpace(novaSenhaHash))
                throw new ArgumentException("Nova senha é obrigatória", nameof(novaSenhaHash));

            SenhaHash = novaSenhaHash;
            SetUpdatedAt();
        }

        public void AtualizarNome(string novoNome)
        {
            if (string.IsNullOrWhiteSpace(novoNome))
                throw new ArgumentException("Nome é obrigatório", nameof(novoNome));

            Nome = novoNome;
            SetUpdatedAt();
        }

        public void AtualizarEmail(Email novoEmail)
        {
            Email = novoEmail;
            SetUpdatedAt();
        }

        public void RegistrarLogin()
        {
            UltimoLogin = DateTime.UtcNow;
            SetUpdatedAt();
        }

        public bool PodeAcessarSistema() => Ativo && !IsDeleted;

        public bool EhAdministrador() => Tipo == TipoUsuario.Administrador;

        public bool EhRecepcionista() => Tipo == TipoUsuario.Recepcionista;
    }
}
