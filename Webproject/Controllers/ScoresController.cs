using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Webproject.Models.Entities;
using Webproject.Models.Viewmodels;
using Webproject.Services;

namespace Webproject.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ScoresController : ControllerBase
    {
        private readonly ArenaArcadeContext _context;
        private readonly GameValidationService _validator;

        public ScoresController(ArenaArcadeContext context, GameValidationService validator)
        {
            _context = context;
            _validator = validator;
        }

        [HttpPost("session/start")]
        public async Task<IActionResult> StartSession([FromBody] StartSessionDto dto)
        {
            var game = await _context.Games.FirstOrDefaultAsync(g => g.GameCode == dto.GameName);
            if (game == null) return BadRequest("Invalid game code.");

            var user = await _context.Users.FirstOrDefaultAsync(u => u.UserId == dto.UserId)
                       ?? await _context.Users.FirstOrDefaultAsync();
            if (user == null) return BadRequest("No player found.");

            var session = new GameSession
            {
                UserId = user.UserId,
                GameId = game.GameId,
                StateJson = dto.InitialStateJson,
                IsCompleted = false,
                UpdatedAt = DateTime.Now
            };

            _context.GameSessions.Add(session);
            await _context.SaveChangesAsync();

            return Ok(new { sessionId = session.SessionId });
        }

        [HttpPost("save")]
        public async Task<IActionResult> SaveScore([FromBody] GameResultDto dto)
        {
            var validation = _validator.ValidateResult(dto);
            if (!validation.IsValid)
            {
                return BadRequest(new { error = validation.ErrorMessage });
            }

            var game = await _context.Games.FirstOrDefaultAsync(g => g.GameCode == dto.GameName);
            if (game == null) return BadRequest("Invalid game code.");

            var user = await _context.Users.FirstOrDefaultAsync(u => u.UserId == dto.UserId)
                       ?? await _context.Users.FirstOrDefaultAsync();
            if (user == null) return BadRequest("No player found in database.");

            // Agar sessionId aaya hai to usay complete mark karein
            if (dto.SessionId.HasValue)
            {
                var session = await _context.GameSessions.FirstOrDefaultAsync(s => s.SessionId == dto.SessionId.Value);
                if (session != null)
                {
                    if (session.IsCompleted)
                        return BadRequest(new { error = "Duplicate submission: session already completed." });

                    session.IsCompleted = true;
                    session.UpdatedAt = DateTime.Now;
                }
            }

            var match = new MatchResult
            {
                UserId = user.UserId,
                GameId = game.GameId,
                Outcome = dto.Outcome,
                Score = validation.VerifiedScore,
                MovesCount = dto.MovesCount,
                DurationSeconds = dto.DurationSeconds,
                PlayedAt = DateTime.Now
            };

            _context.MatchResults.Add(match);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Verified score saved!",
                matchId = match.MatchId,
                verifiedScore = validation.VerifiedScore
            });
        }
        [HttpGet("players")]
        public async Task<IActionResult> GetPlayers()
        {
            var players = await _context.Users
                .OrderBy(u => u.UserId)
                .Select(u => new { u.UserId, u.Username })
                .ToListAsync();

            return Ok(players);
        }

        [HttpPost("players")]
        public async Task<IActionResult> AddPlayer([FromBody] CreatePlayerDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Username))
                return BadRequest(new { error = "Player name is required." });

            var cleanName = dto.Username.Trim();
            var email = $"{cleanName.ToLower().Replace(" ", ".")}@arena.local";

            var exists = await _context.Users.AnyAsync(u =>
                u.Username.ToLower() == cleanName.ToLower() || u.Email.ToLower() == email);
            if (exists)
                return BadRequest(new { error = "Player already exists." });

            var user = new User
            {
                Username = cleanName,
                Email = email,
                PasswordHash = null,
                CreatedAt = DateTime.Now
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return Ok(new { userId = user.UserId, username = user.Username });
        }
    }

    public class CreatePlayerDto
    {
        public string Username { get; set; } = string.Empty;
    }

}