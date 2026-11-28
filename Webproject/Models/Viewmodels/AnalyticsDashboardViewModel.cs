namespace Webproject.Models.Viewmodels
{
    public class AnalyticsDashboardViewModel
    {
        public int TotalMatches { get; set; }
        public int TotalWins { get; set; }
        public double WinRatePercentage { get; set; }
        public double AverageDurationSeconds { get; set; }
        public string MostPlayedGame { get; set; } = "N/A";

        public List<GameStatItem> GameBreakdown { get; set; } = new();
        public List<PlayerStatItem> TopPlayers { get; set; } = new();
    }

    public class GameStatItem
    {
        public string GameTitle { get; set; } = string.Empty;
        public int MatchesPlayed { get; set; }
        public int Wins { get; set; }
        public int AverageScore { get; set; }
    }

    public class PlayerStatItem
    {
        public string Username { get; set; } = string.Empty;
        public int MatchesPlayed { get; set; }
        public int TotalScore { get; set; }
        public double WinRate { get; set; }
    }
}