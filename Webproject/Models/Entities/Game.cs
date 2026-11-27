using System;
using System.Collections.Generic;

namespace Webproject.Models.Entities;

public partial class Game
{
    public int GameId { get; set; }

    public string GameCode { get; set; } = null!;

    public string GameTitle { get; set; } = null!;

    public virtual ICollection<GameSession> GameSessions { get; set; } = new List<GameSession>();

    public virtual ICollection<MatchResult> MatchResults { get; set; } = new List<MatchResult>();
}
