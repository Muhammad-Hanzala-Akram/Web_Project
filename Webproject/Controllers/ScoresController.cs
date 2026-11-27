using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Webproject.Models.Entities;
using Webproject.Models.Viewmodels;

namespace Webproject.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ScoresController : ControllerBase
    {
        private readonly ArenaArcadeContext _context;

        public ScoresController(ArenaArcadeContext context)
        {
            _context = context;
        }

        [HttpPost("save")]
        public async Task<IActionResult> SaveScore([FromBody] GameResultDto dto)
        {
            var game = await _context.Games.FirstOrDefaultAsync(g => g.GameCode == dto.GameName);
            if (game == null) return BadRequest("Invalid game code.");

            var user = await _context.Users.FirstOrDefaultAsync(u => u.UserId == dto.UserId)
                       ?? await _context.Users.FirstOrDefaultAsync();
            if (user == null) return BadRequest("No player found in database.");

            var match = new MatchResult
            {
                UserId = user.UserId,
                GameId = game.GameId,
                Outcome = dto.Outcome,
                Score = dto.Score,
                MovesCount = dto.MovesCount,
                DurationSeconds = dto.DurationSeconds,
                PlayedAt = DateTime.Now
            };

            _context.MatchResults.Add(match);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Score saved!", matchId = match.MatchId });
        }
    }
}