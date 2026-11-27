using Microsoft.AspNetCore.Mvc;

namespace Webproject.Controllers
{
    public class StickmanController : Controller
    {
        public IActionResult Index()
        {
            return View();
        }
    }
}
