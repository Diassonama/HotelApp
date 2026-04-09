// Hotel.Domain/ValueObjects/Cpf.cs
using System.Text.RegularExpressions;

namespace Hotel.Domain.ValueObjects
{
    public class Cpf
    {
        private static readonly Regex CpfRegex = new Regex(@"^\d{11}$", RegexOptions.Compiled);

        public string Value { get; private set; }

        public Cpf(string cpf)
        {
            if (string.IsNullOrWhiteSpace(cpf))
                throw new ArgumentException("CPF é obrigatório", nameof(cpf));

            var cleanCpf = cpf.Replace(".", "").Replace("-", "").Replace(" ", "");

            if (!CpfRegex.IsMatch(cleanCpf))
                throw new ArgumentException("CPF deve conter 11 dígitos", nameof(cpf));

            if (!IsValidCpf(cleanCpf))
                throw new ArgumentException("CPF inválido", nameof(cpf));

            Value = cleanCpf;
        }

        private static bool IsValidCpf(string cpf)
        {
            if (cpf.All(c => c == cpf[0])) // Verifica se todos os dígitos são iguais
                return false;

            var digits = cpf.Select(c => int.Parse(c.ToString())).ToArray();

            // Primeiro dígito verificador
            var sum = 0;
            for (int i = 0; i < 9; i++)
                sum += digits[i] * (10 - i);

            var firstDigit = 11 - (sum % 11);
            if (firstDigit >= 10) firstDigit = 0;

            if (digits[9] != firstDigit) return false;

            // Segundo dígito verificador
            sum = 0;
            for (int i = 0; i < 10; i++)
                sum += digits[i] * (11 - i);

            var secondDigit = 11 - (sum % 11);
            if (secondDigit >= 10) secondDigit = 0;

            return digits[10] == secondDigit;
        }

        public string FormattedValue => $"{Value.Substring(0, 3)}.{Value.Substring(3, 3)}.{Value.Substring(6, 3)}-{Value.Substring(9, 2)}";

        public override string ToString() => FormattedValue;

        public override bool Equals(object obj)
        {
            if (obj is Cpf other)
                return Value == other.Value;
            return false;
        }

        public override int GetHashCode() => Value.GetHashCode();

        public static implicit operator string(Cpf cpf) => cpf.Value;
        public static explicit operator Cpf(string cpf) => new Cpf(cpf);
    }
}
