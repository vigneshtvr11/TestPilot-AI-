"""
This module contains Playwright test scenarios for the User Login feature.

Assumptions:
- The base URL defaults to http://localhost:3000 but can be overridden via BASE_URL env var.
- The login page is at /login.
- Email input is labeled 'Email'.
- Password input is labeled 'Password'.
- Login button is a button with text 'Login'.
- Error messages and toasts are detectable by text content.
- Redirects are verified via page.url.
- For the lockout scenario, the test performs 5 sequential failures to trigger the UI state.
"""

import os
import pytest
from playwright.sync_api import Playwright, sync_playwright, expect

# Configuration
BASE_URL = os.environ.get("BASE_URL", "http://localhost:3000")
LOGIN_URL = f"{BASE_URL}/login"
DASHBOARD_URL = f"{BASE_URL}/dashboard"
RESET_PASSWORD_URL = f"{BASE_URL}/reset-password"

@pytest.fixture(scope="function")
def page(playwright: Playwright):
    browser = playwright.chromium.launch(headless=True)
    context = browser.new_context()
    page = context.new_page()
    page.goto(LOGIN_URL)
    yield page
    browser.close()

def test_successful_login(page):
    """Scenario: Successful login with valid credentials"""
    page.get_by_label("Email").fill("john.doe@example.com")
    page.get_by_label("Password").fill("SecurePass123")
    page.get_by_role("button", name="Login").click()
    
    # Verify redirection
    expect(page).to_have_url(DASHBOARD_URL)
    # Verify welcome message
    expect(page.get_by_text("Welcome, John Doe")).to_be_visible()

def test_failed_login_invalid_credentials(page):
    """Scenario: Failed login with invalid credentials"""
    page.get_by_label("Email").fill("wrong@example.com")
    page.get_by_label("Password").fill("IncorrectPassword")
    page.get_by_role("button", name="Login").click()
    
    # Verify error toast
    expect(page.get_by_text("Invalid credentials")).to_be_visible()
    # Verify user remains on login page
    expect(page).to_have_url(LOGIN_URL)

@pytest.mark.parametrize("email, password, error_message", [
    ("", "ValidPass123", "Email field is required"),
    ("user@example.com", "short", "Password must be at least 8 characters"),
])
def test_field_validation(page, email, password, error_message):
    """Scenario Outline: Field validation for email and password"""
    if email:
        page.get_by_label("Email").fill(email)
    else:
        page.get_by_label("Email").clear()
        
    page.get_by_label("Password").fill(password)
    page.get_by_role("button", name="Login").click()
    
    # Verify validation error message
    expect(page.get_by_text(error_message)).to_be_visible()

@pytest.mark.slow
def test_account_lockout_after_five_attempts(page):
    """Scenario: Account lockout after five failed attempts"""
    email = "user@example.com"
    
    # Simulate 4 failed attempts
    for _ in range(4):
        page.get_by_label("Email").fill(email)
        page.get_by_label("Password").fill("WrongPass1")
        page.get_by_role("button", name="Login").click()
        # Wait for short lived feedback if any
        page.wait_for_timeout(500) 

    # 5th attempt
    page.get_by_label("Email").fill(email)
    page.get_by_label("Password").fill("WrongPassFinal")
    page.get_by_role("button", name="Login").click()
    
    # Verify lockout message
    expect(page.get_by_text("Too many attempts")).to_be_visible()
    
    # Verification that the account is locked (attempting valid login fails)
    page.get_by_label("Email").fill(email)
    page.get_by_label("Password").fill("SecurePass123")
    page.get_by_role("button", name="Login").click()
    expect(page.get_by_text("Too many attempts")).to_be_visible()
    expect(page).not_to_have_url(DASHBOARD_URL)

def test_navigate_to_forgot_password(page):
    """Scenario: Navigate to forgot password page"""
    page.get_by_role("link", name="Forgot password?").click()
    
    # Verify redirection
    expect(page).to_have_url(RESET_PASSWORD_URL)

if __name__ == "__main__":
    # This allows running the file directly via `python test_file.py` 
    # though `pytest` is the preferred runner.
    with sync_playwright() as playwright:
        # Simple health check if run directly
        browser = playwright.chromium.launch(headless=False)
        context = browser.new_context()
        page = context.new_page()
        page.goto(LOGIN_URL)
        print(f"Page title: {page.title()}")
        browser.close()