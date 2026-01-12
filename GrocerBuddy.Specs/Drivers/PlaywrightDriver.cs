using Microsoft.Playwright;
using System.Threading.Tasks;

namespace GrocerBuddy.Specs.Drivers
{
    public class PlaywrightDriver
    {
        public IPage Page { get; private set; } = null!;
        private IPlaywright _playwright = null!;
        private IBrowser _browser = null!;

        public async Task InitializeAsync()
        {
            _playwright = await Playwright.CreateAsync();
            _browser = await _playwright.Chromium.LaunchAsync(new BrowserTypeLaunchOptions
            {
                Headless = true
            });
            Page = await _browser.NewPageAsync();
        }

        public async Task DisposeAsync()
        {
            if (_browser != null)
            {
                await _browser.CloseAsync();
            }
            _playwright?.Dispose();
        }
    }
}
