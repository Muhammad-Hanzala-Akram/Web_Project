using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Webproject.Models.Entities;

namespace Webproject.Controllers
{
    public class LeaderboardController : Controller
    {
        private readonly ArenaArcadeContext _context;

        public LeaderboardController(ArenaArcadeContext context)
        {
            _context = context;
        }

        public async Task<IActionResult> Index(string? gameCode)
        {
            var query = _context.MatchResults
                .Include(m => m.User)
                .Include(m => m.Game)
                .AsQueryable();

            if (!string.IsNullOrEmpty(gameCode))
            {
                query = query.Where(m => m.Game.GameCode == gameCode);
            }

            var topMatches = await query
                .OrderByDescending(m => m.Score)
                .ThenBy(m => m.DurationSeconds)
                .Take(20)
                .ToListAsync();

            ViewBag.SelectedGame = gameCode;
            return View(topMatches);
        }
    }
}