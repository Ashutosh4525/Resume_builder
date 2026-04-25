Resume Builder (Next.js)

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Auth (httpOnly cookies + CSRF)

- Access token is stored in an httpOnly cookie (`rb_access`) instead of `localStorage`.
- Refresh token is stored in an httpOnly cookie (`rb_refresh`).
- Unsafe requests (`POST`, `PUT`, `DELETE`, etc.) require a CSRF header (`X-CSRF-Token`) matching the `rb_csrf` cookie.
  - Client-side helper: `lib/clientAuth.js` (`authFetch`).
  - CSRF bootstrap endpoint (token-auth APIs): `GET /api/csrf`.

## Password Reset Emails (Resend / SendGrid)

`POST /api/auth/forgot` generates a token and emails a reset link when an email provider is configured.

Required env vars:

- `EMAIL_FROM` (verified sender)
- One of:
  - `RESEND_API_KEY` (provider auto-detected as `resend`)
  - `SENDGRID_API_KEY` (provider auto-detected as `sendgrid`)
- Optional:
  - `EMAIL_PROVIDER` (`resend` | `sendgrid`) to force a provider
  - `APP_URL` (e.g. `http://localhost:3000`) to build the reset link; if omitted, it is derived from the request host.

## Email Verification (Nodemailer / SMTP) (Optional)

Scaffolded endpoints:

- `POST /api/auth/verify/request` (requires auth + CSRF)
- `GET /api/auth/verify/confirm?token=...`

SMTP env vars (for Nodemailer):

- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`
- `SMTP_FROM` (or reuse `EMAIL_FROM`)

## Custom Resume Layout Controls

In the Templates tab you can edit the custom template config (and export it as JSON):

- Header alignment: `headerAlign` (`left` | `center` | `right`)
- Section title decoration: `sectionTitleStyle` (`plain` | `line`)
- Section title position (for `line`): `sectionTitlePlacement` (`start` | `center` | `end`)
- Divider between sections: `dividerEnabled`, `dividerColor`, `dividerThickness`, `dividerMarginY`
- Section spacing: `sectionGap`

The template defaults live in `components/templates/templateLibrary.js`, and rendering logic is in `components/templates/TemplateRenderer.jsx`.

Example `custom-template.json`:

```json
{
  "name": "My Clean Template",
  "layout": "single",
  "accent": "#7c3aed",
  "surface": "#ffffff",
  "text": "#111827",
  "muted": "#6b7280",
  "sections": ["summary", "skills", "experience", "projects", "education"],
  "headerAlign": "center",
  "sectionTitleStyle": "line",
  "sectionTitlePlacement": "center",
  "sectionGap": 24,
  "dividerEnabled": true,
  "dividerColor": "#e5e7eb",
  "dividerThickness": 1,
  "dividerMarginY": 12
}
```

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
