namespace Webproject.Models.Viewmodels
{
    public class GameResultDto
    {
        public string GameName { get; set; } = string.Empty;
        public string Outcome { get; set; } = string.Empty;
        public int Score { get; set; }
        public int MovesCount { get; set; }
        public int DurationSeconds { get; set; }
        public int UserId { get; set; } = 1;
    }
}