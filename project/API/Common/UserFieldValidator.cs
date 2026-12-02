using System.Text.RegularExpressions;

namespace API.Common
{
    public static class UserFieldValidator
    {
        // Tempo limite evita que um texto muito grande trave o servidor
        private static readonly TimeSpan Timeout = TimeSpan.FromMilliseconds(100);

        private static readonly Regex NameRegex = new(@"^[\p{L}\s'.-]+$", RegexOptions.None, Timeout);

        private static readonly Regex EmailRegex = new(@"^[^@\s]+@[^@\s.]+(\.[^@\s.]+)+$", RegexOptions.None, Timeout);

        public static bool IsValidName(string name) => NameRegex.IsMatch(name);

        public static bool IsValidCity(string city) => NameRegex.IsMatch(city);

        public static bool IsValidEmail(string email) => EmailRegex.IsMatch(email);
    }
}
