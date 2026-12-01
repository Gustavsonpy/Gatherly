using System.Text.RegularExpressions;

namespace API.Common
{
    public static class UserFieldValidator
    {
        private static readonly Regex NameRegex = new(@"^[\p{L}\s'.-]+$");

        private static readonly Regex EmailRegex = new(@"^[^@\s]+@[^@\s.]+(\.[^@\s.]+)+$");

        public static bool IsValidName(string name) => NameRegex.IsMatch(name);

        public static bool IsValidCity(string city) => NameRegex.IsMatch(city);

        public static bool IsValidEmail(string email) => EmailRegex.IsMatch(email);
    }
}
