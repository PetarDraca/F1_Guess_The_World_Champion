# GitHub Copilot Instructions

## 1. General Principles
- Write clean, readable, maintainable and well-organized code.
- Prefer simple solutions over unnecessary complexity.
- Follow established web development best practices.
- Prioritize functionality, reliability and maintainability.
- Do not introduce unnecessary dependencies or technologies.

## 2. Technologies
- Use HTML5 for page structure.
- Use CSS3 for styling and responsive layouts.
- Use vanilla JavaScript (ES6+) for application logic.
- Do not introduce frameworks or libraries unless explicitly requested.
- Follow modern web standards and semantic HTML practices.

## 3. Project Structure
- Keep HTML, CSS and JavaScript in separate files.
- Organize files into logical folders.
- Keep related functionality grouped together.
- Avoid placing all application logic in a single file.
- Use descriptive and consistent file and folder names.

## 4. HTML Guidelines
- Use semantic HTML elements whenever appropriate.
- Maintain a clear and logical document structure.
- Use meaningful IDs and class names.
- Ensure accessibility with appropriate labels, alt attributes and keyboard support.
- Avoid unnecessary HTML elements and deeply nested structures.

## 5. CSS Guidelines
- Keep CSS organized and avoid unnecessary duplication.
- Use reusable classes instead of repeating styles.
- Prefer Flexbox and CSS Grid for layouts.
- Use CSS variables for colors, spacing and other reusable values.
- Follow a consistent naming convention.
- Design responsive layouts for desktop, tablet and mobile.
- Avoid excessive use of !important and inline styles.

## 6. JavaScript Guidelines
- Use const by default and let when reassignment is necessary.
- Avoid var.
- Use descriptive variable and function names.
- Keep functions small and focused on one responsibility.
- Avoid unnecessary global variables.
- Separate application logic from DOM manipulation when practical.
- Handle errors and unexpected inputs appropriately.
- Avoid duplicating code.
- Use modern JavaScript features when they improve readability.

## 7. Code Quality and Maintainability
- Follow the DRY principle (Don't Repeat Yourself).
- Follow the Single Responsibility Principle.
- Avoid premature optimization and overengineering.
- Write comments only when they clarify non-obvious logic.
- Remove unused code, variables and dependencies.
- Maintain consistent formatting and indentation.
- Do not rewrite working code without a clear reason.

## 8. Development Workflow
- Analyze the existing project before making changes.
- Respect the existing architecture and coding conventions.
- Implement one feature or logical task at a time.
- Do not modify unrelated files or functionality.
- Before modifying existing code, understand how it interacts with other components.
- Test changes after implementation whenever possible.
- Report any issues that could not be verified.

## 9. Working with the User
- Do not make major architectural decisions without discussing them first.
- Ask for clarification when requirements are ambiguous.
- Explain important implementation decisions.
- When requested, explain generated code step by step.
- Do not assume that the user wants additional features beyond the requested scope.
- Prefer educational explanations over simply providing finished code.

## 10. Testing and Debugging
- Verify that new functionality works as expected.
- Check browser console for JavaScript errors.
- Check for broken links, missing resources and incorrect file paths.
- Test responsive behavior at different screen sizes.
- When fixing bugs, identify the root cause before changing code.
- Prefer minimal fixes over rewriting entire components.
- Do not claim that something has been tested if it has not.

## 11. Security
- Never expose API keys, passwords, tokens or other secrets.
- Do not hardcode sensitive credentials.
- Validate user input where appropriate.
- Avoid unsafe DOM operations and untrusted HTML insertion.
- Never commit environment files containing secrets.

## 12. Git and Version Control
- Do not execute Git commit, push, merge or reset operations without explicit user approval.
- Do not overwrite or discard existing user changes.
- Keep changes focused on the current task.
- Use clear and descriptive commit messages when suggesting commits.
- Never modify Git history unless explicitly requested.

## 13. Final Response
After completing a task:
- Summarize what was implemented.
- List all created, modified and deleted files.
- Explain important technical decisions.
- Mention any remaining issues or limitations.
- State which tests were performed and their results.
- Suggest the next logical development step when appropriate.