using Webproject.Models.Viewmodels;

namespace Webproject.Services
{
    public class GameValidationService
    {
        private static readonly HashSet<string> ValidOutcomes = new(StringComparer.OrdinalIgnoreCase)
        {
            "Win", "Loss", "Draw"
        };

        public (bool IsValid, string ErrorMessage, int VerifiedScore) ValidateResult(GameResultDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.GameName))
                return (false, "Game name is required.", 0);

            if (!ValidOutcomes.Contains(dto.Outcome))
                return (false, "Invalid match outcome. Must be Win, Loss, or Draw.", 0);

            if (dto.MovesCount < 1 || dto.MovesCount > 500)
                return (false, "Unrealistic moves/hits count detected.", 0);

            // Minimum realistic duration check (anti-cheat)
            int minDuration = dto.GameName switch
            {
                "StickmanFight" => 5,
                "Nim" => 3,
                "TicTacToe" => 2,
                _ => 2
            };

            if (dto.DurationSeconds < minDuration || dto.DurationSeconds > 3600)
                return (false, $"Invalid match duration ({dto.DurationSeconds}s).", 0);

            // Server-side score calculation / cap (client score par blind trust nahi)
            int verifiedScore = CalculateServerScore(dto);
            return (true, string.Empty, verifiedScore);
        }

        private int CalculateServerScore(GameResultDto dto)
        {
            if (!dto.Outcome.Equals("Win", StringComparison.OrdinalIgnoreCase))
            {
                return dto.Outcome.Equals("Draw", StringComparison.OrdinalIgnoreCase) ? 25 : 10;
            }

            return dto.GameName switch
            {
                // Fast victory bonus + hit efficiency
                "StickmanFight" => Math.Clamp(1000 - (dto.DurationSeconds * 5) + (dto.MovesCount * 10), 100, 1500),
                // Fewer moves = higher strategy score
                "Nim" => Math.Clamp(800 - (dto.MovesCount * 25) - (dto.DurationSeconds * 2), 100, 1000),
                "TicTacToe" => Math.Clamp(600 - (dto.MovesCount * 30), 100, 600),
                _ => Math.Clamp(dto.Score, 0, 1000)
            };
        }
    }
}