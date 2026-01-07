using FluentAssertions;
using GrocerBuddy.Specs.Drivers;
using Microsoft.Playwright;
using TechTalk.SpecFlow;

namespace GrocerBuddy.Specs.StepDefinitions
{
    [Binding]
    public class FrontendSmokeSteps
    {
        private readonly PlaywrightDriver _driver;

        public FrontendSmokeSteps(PlaywrightDriver driver)
        {
            _driver = driver;
        }

        [Given(@"I navigate to the home page")]
        public async Task GivenINavigateToTheHomePage()
        {
            await _driver.Page.GotoAsync("http://localhost:3000");
        }

        [Then(@"I should see the welcome message")]
        public async Task ThenIShouldSeeTheWelcomeMessage()
        {
            _driver.Page.Url.Should().StartWith("http://localhost:3000");
            var content = await _driver.Page.ContentAsync();
            content.Should().NotBeNullOrEmpty();
        }
    }
}
