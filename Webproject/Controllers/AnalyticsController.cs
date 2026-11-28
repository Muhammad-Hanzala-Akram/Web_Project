using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Webproject.Models.Entities;
using Webproject.Models.Viewmodels;

namespace Webproject.Controllers
{
    public class AnalyticsController : Controller
    {
        private readonly ArenaArcadeContext _context;

        public AnalyticsController(ArenaArcadeContext context)
        {
            _context = context;
        }

        public async Task<IActionResult> Index()
        {
            var matches = await _context.MatchResults
                .Include(m => m.Game)
                .Include(m => m.User)
                .ToListAsync();

            int totalMatches = matches.Count;
            int totalWins = matches.Count(m => m.Outcome.Equals("Win", StringComparison.OrdinalIgnoreCase));

            var gameBreakdown = matches
                .GroupBy(m => m.Game.GameTitle)
                .Select(g => new GameStatItem
                {
                    GameTitle = g.Key,
                    MatchesPlayed = g.Count(),
                    Wins = g.Count(x => x.Outcome.Equals("Win", StringComparison.OrdinalIgnoreCase)),
                    AverageScore = (int)Math.Round(g.Average(x => x.Score))
                })
                .OrderByDescending(g => g.MatchesPlayed)
                .ToList();

            var topPlayers = matches
                .GroupBy(m => m.User.Username)
                .Select(u => new PlayerStatItem
                {
                    Username = u.Key,
                    MatchesPlayed = u.Count(),
                    TotalScore = u.Sum(x => x.Score),
                    WinRate = Math.Round((double)u.Count(x => x.Outcome.Equals("Win", StringComparison.OrdinalIgnoreCase)) / u.Count() * 100, 1)
                })
                .OrderByDescending(p => p.TotalScore)
                .Take(5)
                .ToList();

            var viewModel = new AnalyticsDashboardViewModel
            {
                TotalMatches = totalMatches,
                TotalWins = totalWins,
                WinRatePercentage = totalMatches > 0 ? Math.Round((double)totalWins / totalMatches * 100, 1) : 0,
                AverageDurationSeconds = totalMatches > 0 ? Math.Round(matches.Average(m => m.DurationSeconds), 1) : 0,
                MostPlayedGame = gameBreakdown.FirstOrDefault()?.GameTitle ?? "No Matches Yet",
                GameBreakdown = gameBreakdown,
                TopPlayers = topPlayers
            };

            return View(viewModel);
        }
    }
}