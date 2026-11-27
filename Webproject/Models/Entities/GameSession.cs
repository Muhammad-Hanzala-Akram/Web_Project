using System;
using System.Collections.Generic;

namespace Webproject.Models.Entities;

public partial class GameSession
{
    public int SessionId { get; set; }

    public int UserId { get; set; }

    public int GameId { get; set; }

    public string StateJson { get; set; } = null!;

    public bool IsCompleted { get; set; }

    public DateTime UpdatedAt { get; set; }

    public virtual Game Game { get; set; } = null!;

    public virtual User User { get; set; } = null!;
}
