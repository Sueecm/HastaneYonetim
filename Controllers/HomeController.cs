using Microsoft.AspNetCore.Mvc;

namespace HastaneYonetim.Controllers;

public class HomeController : Controller
{
    public IActionResult Index()
    {
        return View();
    }
}
