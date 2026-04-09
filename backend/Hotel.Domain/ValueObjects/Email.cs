// Hotel.Domain/ValueObjects/Email.cs
using System.Text.RegularExpressions;

namespace Hotel.Domain.ValueObjects
{
    public class Email
    {
        private static readonly Regex EmailRegex = new Regex(
            @"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$",
            RegexOptions.Compiled | RegexOptions.IgnoreCase);

        public string Value { get; private set; }

        public Email(string email)
        {
            if (string.IsNullOrWhiteSpace(email))
                throw new ArgumentException("Email é obrigatório", nameof(email));

            if (!EmailRegex.IsMatch(email))
                throw new ArgumentException("Email inválido", nameof(email));

            Value = email.ToLowerInvariant();
        }

        public override string ToString() => Value;

        public override bool Equals(object obj)
        {
            if (obj is Email other)
                return Value == other.Value;
            return false;
        }

        public override int GetHashCode() => Value.GetHashCode();

        public static implicit operator string(Email email) => email.Value;
        public static explicit operator Email(string email) => new Email(email);
    }
}
