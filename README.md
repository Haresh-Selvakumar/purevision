# Daynera by Pure Vision

Private frontend prototype for the Daynera sunglasses storefront. Daynera is a provisional name. Sample products and prices only; this project does not accept orders or payments.

## Development

Requires Node.js 22.12+ and npm.

```sh
npm ci
npm run dev
```

```sh
npm run build
npm run preview
```

## Team workflow

Clone this repository with your own GitHub account. Create a branch for each task, push it, and open a pull request into `main`. Review changes before merging. Assign work by component to reduce conflicts. Invite teammates from repository Settings → Collaborators; no shared credentials are needed.

Commit the lockfile. Never commit API keys, `.env` files, dependencies or build output. Use `.env.example` only for documented, non-secret placeholder values.

## Initial implementation

The first feature branch contains an animated homepage foundation, shape filters, sample frame details and fit guidance. Shopping bag and checkout remain later tasks. Product artwork is explicitly illustrative and must be replaced with matching stock photography before launch.

