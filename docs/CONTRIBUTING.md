# Contributing

Thanks for helping improve Zain's Serenity. Contributions should keep the project focused on a polished, maintainable single-property hospitality template.

## Before starting

- Check open pull requests and current main before creating new work.
- Keep the stack and deployment model unchanged unless maintainers explicitly approve a migration.
- Do not introduce paid or external integrations without a clear approved requirement.
- Keep the MIT license.
- Do not replace the product with a multi-tenant SaaS architecture.
- Avoid replacing the existing visual language wholesale; prefer consistent improvements to the ocean-blue/cyan design system and accessible patterns.

## Development workflow

1. Create a focused branch from the latest main.
2. Inspect the existing page, route handler, schema, tests and docs before changing behaviour.
3. Implement domain validation and authorization in server modules first.
4. Add UI states for loading, empty, success, validation failure and server failure.
5. Add unit and/or Playwright coverage for changed behaviour.
6. Update the relevant documentation and environment example if a new configuration value is introduced.
7. Run `npm test`, `npm run typecheck`, `npm run lint` and `npm run build`.
8. Open a pull request with scope, design notes, security considerations and test evidence.

## Code conventions

- TypeScript for application code.
- Prefer named helpers for business rules shared by multiple routes.
- Keep route handlers small enough to audit.
- Use Mongoose model reuse patterns to avoid duplicate model compilation in development.
- Validate ObjectIds before queries where route parameters are untrusted.
- Use explicit field projections and stable API response DTOs.
- Never trust browser-supplied price, role, booking ownership or payment status.
- Use accessible labels, keyboard operation, visible focus and reduced-motion support.
- Do not add packages for functionality that can be provided safely by the existing stack.

## Database changes

Document new collections, indexes, retention, ownership and deletion behaviour. Plan how existing documents behave when a new field is missing. Test duplicate index conflicts and concurrent updates. Avoid storing secrets or unnecessary PII.

## Pull-request content

A good pull request explains:
- The user or operational problem.
- The design/architecture decision.
- Changed routes, models, environment values and indexes.
- Privacy/security effects.
- Tests run and results.
- Screenshots for meaningful visual changes.
- Known limitations and rollback notes.

## Scope boundaries

Payment processing, automated refunds, a multi-property tenant platform, new hosting infrastructure and paid providers are outside the current product scope unless expressly approved. The offline payment ledger is a manual record, not a processor integration.
