using GrocerBuddy.Specs.Drivers;
using TechTalk.SpecFlow;

namespace GrocerBuddy.Specs.Hooks
{
    [Binding]
    public class Hooks
    {
        private readonly PlaywrightDriver _driver;

        public Hooks(PlaywrightDriver driver)
        {
            _driver = driver;
        }

        [BeforeScenario]
        public async Task BeforeScenario()
        {
            await _driver.InitializeAsync();
        }

        [AfterScenario]
        public async Task AfterScenario()
        {
            await _driver.DisposeAsync();
        }
    }
}
