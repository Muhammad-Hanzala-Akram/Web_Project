using Microsoft.AspNetCore.Mvc;

namespace Webproject.Controllers
{
    public class TicTacToeController : Controller
    {
        public IActionResult Index()
        {
            return View();
        }
    }
}
