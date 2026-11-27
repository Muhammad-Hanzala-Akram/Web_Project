using System;
using System.Collections.Generic;

namespace Webproject.Models.Entities;

public partial class MatchResult
{
    public int MatchId { get; set; }

    public int UserId { get; set; }

    public int GameId { get; set; }

    public string Outcome { get; set; } = null!;

    public int Score { get; set; }

    public int MovesCount { get; set; }

    public int DurationSeconds { get; set; }

    public DateTime PlayedAt { get; set; }

    public virtual Game Game { get; set; } = null!;

    public virtual User User { get; set; } = null!;
}
