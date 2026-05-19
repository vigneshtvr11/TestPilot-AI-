Feature: User Login
  As a registered user
  I want to be able to log in to the application
  So that I can access my dashboard

  Background:
    Given the user navigates to the login page at "/login"

  Scenario: Successful login with valid credentials
    When the user enters "john.doe@example.com" in the email field
    And the user enters "SecurePass123" in the password field
    And the user clicks the "Login" button
    Then they should be redirected to "/dashboard"
    And they should see a welcome message "Welcome, John Doe"

  Scenario: Failed login with invalid credentials
    When the user enters "wrong@example.com" in the email field
    And the user enters "IncorrectPassword" in the password field
    And the user clicks the "Login" button
    Then they should see an error toast message "Invalid credentials"
    And they should remain on the login page

  Scenario Outline: Field validation for email and password
    When the user enters "<email>" in the email field
    And the user enters "<password>" in the password field
    And the user clicks the "Login" button
    Then they should see a validation error "<error_message>"

    Examples:
      | email               | password  | error_message                          |
      |                     | ValidPass123 | Email field is required                |
      | user@example.com    | short     | Password must be at least 8 characters |

  Scenario: Account lockout after five failed attempts
    Given a user has failed to log in 4 times within the last 15 minutes
    When the user enters "user@example.com" in the email field
    And the user enters an incorrect password for the 5th time
    And the user clicks the "Login" button
    Then they should see an error message "Too many attempts"
    And the account should be locked

  Scenario: Navigate to forgot password page
    When the user clicks the "Forgot password?" link
    Then they should be redirected to "/reset-password"