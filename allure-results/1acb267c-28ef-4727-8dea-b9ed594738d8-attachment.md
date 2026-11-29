# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: web\login.spec.ts >> OrangeHRM Login Tests >> TC05 - Logout after successful login @master @sanity @end-to-end @web
- Location: tests\web\login.spec.ts:69:5

# Error details

```
Error: browserContext.close: spawn UNKNOWN
```

# Page snapshot

```yaml
- generic [ref=f2e4]:
  - generic [ref=f2e6]:
    - img "company-branding" [ref=f2e8]
    - generic [ref=f2e9]:
      - heading "Login" [level=5] [ref=f2e10]
      - generic [ref=f2e11]:
        - generic [ref=f2e13]:
          - paragraph [ref=f2e14]: "Username : Admin"
          - paragraph [ref=f2e15]: "Password : admin123"
        - generic [ref=f2e16]:
          - generic [ref=f2e18]:
            - generic [ref=f2e19]:
              - generic [ref=f2e20]: 
              - generic [ref=f2e21]: Username
            - textbox "Username" [active] [ref=f2e23]
          - generic [ref=f2e25]:
            - generic [ref=f2e26]:
              - generic [ref=f2e27]: 
              - generic [ref=f2e28]: Password
            - textbox "Password" [ref=f2e30]
          - button "Login" [ref=f2e32] [cursor=pointer]
          - paragraph [ref=f2e34] [cursor=pointer]: Forgot your password?
      - generic [ref=f2e35]:
        - generic [ref=f2e36]:
          - link [ref=f2e37] [cursor=pointer]:
            - /url: https://www.linkedin.com/company/orangehrm/mycompany/
          - link [ref=f2e40] [cursor=pointer]:
            - /url: https://www.facebook.com/OrangeHRM/
          - link [ref=f2e43] [cursor=pointer]:
            - /url: https://twitter.com/orangehrm?lang=en
          - link [ref=f2e46] [cursor=pointer]:
            - /url: https://www.youtube.com/c/OrangeHRMInc
        - generic [ref=f2e49]:
          - paragraph [ref=f2e50]: OrangeHRM OS 5.9
          - paragraph [ref=f2e51]:
            - text: © 2005 - 2026
            - link "OrangeHRM, Inc" [ref=f2e52] [cursor=pointer]:
              - /url: http://www.orangehrm.com
            - text: . All rights reserved.
  - img "orangehrm-logo" [ref=f2e54]
```