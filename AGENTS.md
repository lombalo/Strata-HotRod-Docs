# Contributor and agent guide

## Scope

This repository is independent, community-maintained documentation for Strata-HotRod. Do not edit the engine or claim official endorsement. Upstream: https://github.com/sangharshadhyeta/Strata-HotRod

## Development

- Use Node.js 22 or newer and VitePress.
- Run `npm install` once locally; commit the generated `package-lock.json`. Subsequently use `npm ci`.
- `npm run docs:dev` starts the local server.
- `npm run docs:build` must succeed before submitting changes.
- Keep Markdown content in `docs/`. Use one H1 per page, descriptive kebab-case filenames, and folders by topic. The sidebar discovers pages automatically.
- Use VitePress's default theme, components, code fences and containers instead of custom front-end dependencies. Edit `docs/.vitepress/config.mts` only for global settings.
- Never commit the built site, cache, model files, tokens or local configuration.

## Evidence and automation

- Validate feature support against the relevant upstream commit, source file, or reproducible test. Distinguish tested, documented and planned behavior.
- Do not invent flags, hardware requirements, metrics, model support or defaults.
- Keep machine-generated references separate from hand-written guides (use `docs/generated/` for generated pages).
- Future upstream checks must detect changes, record source commits, and propose reviewable updates; never automatically publish unverified technical claims.
- CI builds pull requests and deploys only from main. Keep permissions minimal and never expose secrets to untrusted PRs.

## Writing style

Use concise English, practical commands, source links, warnings for version-sensitive behavior, and clear troubleshooting steps.
