# Environment Setup

This project supports both MySQL and PostgreSQL.

## Files in this folder

- `mysql.env.example` - template for MySQL configuration
- `postgresql.env.example` - template for PostgreSQL configuration

## How to use

1. Choose one template (`mysql.env.example` or `postgresql.env.example`).
2. Copy it to the project root as `.env`.
3. Fill in credentials for your machine.
4. Keep `.env` local only (already ignored by `.gitignore`).

## Optional local env directory

You can also keep split local files inside `.env/` (for example `.env/local.env`).
That directory is ignored by git as well.
