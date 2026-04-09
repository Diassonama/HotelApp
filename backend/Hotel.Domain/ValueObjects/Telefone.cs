// Hotel.Domain/ValueObjects/Telefone.cs
using System.Text.RegularExpressions;

namespace Hotel.Domain.ValueObjects
{
    public class Telefone
    {
        private static readonly Regex TelefoneRegex = new Regex(@"^\d{10,11}$", RegexOptions.Compiled);

        public string Value { get; private set; }

        public Telefone(string telefone)
        {
            if (string.IsNullOrWhiteSpace(telefone))
                throw new ArgumentException("Telefone é obrigatório", nameof(telefone));

            var cleanTelefone = telefone.Replace("(", "").Replace(")", "").Replace("-", "").Replace(" ", "");

            if (!TelefoneRegex.IsMatch(cleanTelefone))
                throw new ArgumentException("Telefone deve conter 10 ou 11 dígitos", nameof(telefone));

            Value = cleanTelefone;
        }

        public string FormattedValue
        {
            get
            {
                if (Value.Length == 10)
                    return $"({Value.Substring(0, 2)}) {Value.Substring(2, 4)}-{Value.Substring(6, 4)}";
                else
                    return $"({Value.Substring(0, 2)}) {Value.Substring(2, 5)}-{Value.Substring(7, 4)}";
            }
        }

        public bool IsCelular => Value.Length == 11;

        public override string ToString() => FormattedValue;

        public override bool Equals(object obj)
        {
            if (obj is Telefone other)
                return Value == other.Value;
            return false;
        }

        public override int GetHashCode() => Value.GetHashCode();

        public static implicit operator string(Telefone telefone) => telefone.Value;
        public static explicit operator Telefone(string telefone) => new Telefone(telefone);
    }
}
