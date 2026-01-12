Feature: FrontendSmoke
    As a user
    I want to visit the GrocerBuddy website
    So that I can verify it is running

Scenario: Visit Home Page
    Given I navigate to the home page
    Then I should see the welcome message
