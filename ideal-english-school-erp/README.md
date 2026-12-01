# Ideal English School ERP v5 Pro

Modular PHP, CSS, and JavaScript architecture for **Ideal English School, Dholai Bazaar, Cachar, Assam** (ESTD: 1999 | Academic Session: 2026-27).

## Directory Layout

- `index.php`, `login.php`, `logout.php`, `.htaccess` — Application entry points and Apache/LiteSpeed rules
- `config/` — Application constants, MySQL PDO connection, and bootstrap configuration
- `includes/` — PHP session, authentication, RBAC helpers, and shared layout partials (`header.php`, `sidebar.php`, `navbar.php`, `footer.php`)
- `assets/css/` — Modular stylesheets (`variables.css`, `main.css`, `layout.css`, `components.css`, `dashboard.css`, `forms.css`, `tables.css`, `modals.css`, `print.css`, `themes.css`, `responsive.css`)
- `assets/js/` — Core runtime (`config.js`, `state.js`, `router.js`, `navigation.js`, `notifications.js`, `search.js`, `theme.js`, `permissions.js`, `app.js`), reusable UI components (`components/`), utilities (`utils/`), and feature modules (`modules/`)
- `assets/images/` — School crest logo and media folders (`logo/`, `students/`, `staff/`, `documents/`)
- `pages/` — Per-module PHP page wrappers for future server-rendered expansion
- `templates/` — Printable document templates (`marksheet/`, `certificates/`, `receipts/`, `id-cards/`, `reports/`)
- `api/` — JSON API endpoints (`auth.php` and domain subdirectories)
- `database/` — MySQL schema (`schema.sql`) and migrations (`migrations/`)

## Deployment (Hostinger / Apache / PHP 8.2+)

1. Upload the `ideal-english-school-erp/` contents to `public_html/` (or a subdirectory).
2. Import `database/schema.sql` and `database/migrations/001_initial_schema.sql` into MySQL (optional; falls back cleanly to browser storage if no database is configured).
3. Configure `IES_DB_HOST`, `IES_DB_NAME`, `IES_DB_USER`, and `IES_DB_PASS` environment variables or update `config/database.php`.
