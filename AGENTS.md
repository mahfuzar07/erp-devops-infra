# Infrastructure agent instructions

Read workspace ../AGENTS.md, ../ERP_ARCHITECTURE.md, docs/01_PRD.md through docs/06_Plan.md, this file and README.md before operational changes. This repo owns production Compose orchestration, Nginx/TLS, deployment, backup and restore for API, portal and storefront.

- Treat deployment, migrations, restarts, restore, volume removal, backup retention, firewall/TLS changes as production-impacting. Do not execute without explicit user request.
- Trace service names, Compose include paths, health checks, ports, networks, persistent volumes and Nginx upstreams together. Preserve readiness checks and immutable image behavior.
- Never read/print/commit .env.production or secrets. Use .env.production.example and variable names only.
- Keep backup/restore safety gates. Never delete user backups or alter retention/data handling without explicit scope.
- Validate with local static/config tests where possible. Inspect scripts before commands that mutate infrastructure or contact live systems.
- Cross-app deploy changes must be checked against affected Compose files and health/readiness behavior. Report each repository touched.

## File-size limit (strict)

Handwritten code, tests, and scripts must remain below 600 lines per file. Start extracting cohesive responsibilities at 450–500 lines; do not expand a file near or above the hard limit. Keep changes scoped; generated/vendor files and immutable deployment artifacts are excluded.

