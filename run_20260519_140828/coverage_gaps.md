**Functional Gaps**
*   **Email Format Validation:** No test for malformed email strings (e.g., "plainaddress", "#@%^%#$@#$@#.com").
*   **Password Boundary Analysis:** No test for exactly 8 characters (the minimum requirement) or maximum length limits.
*   **Whitespace Handling:** Missing coverage for leading/trailing spaces in both email and password fields.
*   **Email Case Sensitivity:** No verification that `John.Doe@example.com` is treated the same as `john.doe@example.com`.
*   **Successful Login Counter Reset:** No test to ensure that a successful login within the 5-attempt window resets the failure counter.
*   **Lockout Time Window:** No verification of the "15 minutes" logic (e.g., 5 failures spread over 20 minutes should not trigger a lock).

**Security & Edge Cases**
*   **Input Sanitization:** No testing for SQL injection strings or XSS payloads in the email/password fields.
*   **Session Persistence:** Missing verification that a user remains on `/dashboard` after a page refresh (session/cookie check).
*   **Unauthorized Access:** No test for unauthenticated users attempting to access `/dashboard` directly.
*   **Information Leakage:** No check to ensure that the "Invalid credentials" message is identical for both non-existent emails and wrong passwords.

**Non-Functional & Reliability**
*   **Lockout Concurrency:** No verification of whether the lockout is account-based (specific email) or IP-based.
*   **Race Conditions:** The Playwright lockout loop uses `wait_for_timeout(500)`, which is arbitrary and brittle; it should wait for a specific UI state or network response.
*   **Dynamic Welcome Message:** The test hardcodes "Welcome, John Doe"; it does not verify that the name matches the specific user account used for login.
*   **Cross-Browser Consistency:** Tests are only configured for Chromium; no coverage for Firefox or WebKit where CSS/Toast behavior may differ.