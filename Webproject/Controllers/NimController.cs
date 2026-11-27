using Microsoft.AspNetCore.Mvc;

namespace Webproject.Controllers
{
    public class NimController : Controller
    {
        public IActionResult Index()
        {
            return View();
        }
    }
}
