using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;

namespace YourNamespace.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CategoryController : ControllerBase
    {
        // GET: api/category
        [HttpGet]
        public ActionResult<IEnumerable<object>> GetCategories()
        {
            // Hardcoded lijst van 3 categorieën
            var categories = new List<object>
            {
                new { Id = 1, CategoryName = "Small", CategoryValue = 25 },
                new { Id = 2, CategoryName = "Medium", CategoryValue = 50 },
                new { Id = 3, CategoryName = "Large", CategoryValue = 100 }
            };

            return Ok(categories);
        }
    }
}
