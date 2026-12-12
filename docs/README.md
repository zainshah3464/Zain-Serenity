# Zain's Serenity — Technical Documentation

This documentation set describes the single-property hospitality demo, its guest experience, administration workflows, implementation boundaries and deployment practices.

**Project author:** Zain Shah  
**Maintained by:** Ceylivo Studio  
**License:** MIT  
**Application:** Next.js App Router on Node.js, deployed on Vercel.

## Documentation map

| Guide | Use it for |
| --- | --- |
| [Product](./PRODUCT.md) | Product intent, audience, boundaries and operating assumptions |
| [Features](./FEATURES.md) | Guest, property operations, analytics and PWA capabilities |
| [Architecture](./ARCHITECTURE.md) | Runtime layers, request flow and system diagram |
| [API reference](./API-REFERENCE.md) | Route handlers, methods, access and request examples |
| [Database](./DATABASE.md) | MongoDB models, relationships, retention and indexes |
| [Security](./SECURITY.md) | Authentication, authorization, data handling and operational safeguards |
| [Analytics](./ANALYTICS.md) | Consent, session model, event catalogue and reporting |
| [Deployment](./DEPLOYMENT.md) | Local setup, Vercel configuration and release checklist |
| [Testing](./TESTING.md) | Unit, type, build, browser and acceptance tests |
| [Developer guide](./DEVELOPER-GUIDE.md) | Repository conventions, local workflow and extension points |
| [Contributing](./CONTRIBUTING.md) | Pull-request and contribution workflow |
| [Code of conduct](./CODE-OF-CONDUCT.md) | Community behaviour expectations |
| [Troubleshooting](./TROUBLESHOOTING.md) | Common setup and runtime issues |
| [FAQ](./FAQ.md) | Scope, integrations, payments and common questions |
| [Changelog](./CHANGELOG.md) | Release-level changes and compatibility notes |
| [Roadmap](./ROADMAP.md) | Completed work, next priorities and deferred scope |

## Visual diagrams

The diagrams below are embedded as inline SVG previews. Open each SVG in a new tab to zoom or download the original vector.

### System architecture

![Zain's Serenity system architecture](./system-architecture.svg)

### Reservation lifecycle

![Reservation lifecycle and operational transitions](./booking-lifecycle.svg)

### First-party analytics flow

![Consent-aware first-party analytics flow](./analytics-data-flow.svg)

[Download the project handbook PDF](./PROJECT-HANDBOOK.pdf)

## Documentation conventions

- Route and model names are repository paths, not separate hosted API products.
- Optional integrations are controlled by environment values; missing credentials do not imply that a provider is configured.
- Payment ledger entries describe staff-recorded external transactions. They do not represent gateway settlement.
- The default property is fictional. Replace all sample names, claims, policies, room content, imagery and contact details before adapting the template for a real property.
- Read the security and deployment guides before exposing an installation to real guests.

## Maintainers and attribution

The project was authored by **Zain Shah** and is maintained as a software development showcase by **Ceylivo Studio**. See the root README and MIT license for repository-level information.
