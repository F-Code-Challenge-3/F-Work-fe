# F-Work Frontend

React + Vite, written in JavaScript.

- New here? Read [Basics before coding](https://github.com/F-Code-Challenge-3/F-Work-document/blob/main/onboarding/kien-thuc-co-ban.md) (Vietnamese).
- Before writing code, read [CODING_CONVENTIONS.md](CODING_CONVENTIONS.md) (Vietnamese).

## Daily commands

```bash
npm install     # after cloning, or when package.json changes
npm run dev     # start the app
npm run lint    # check for code problems
npm test        # run tests
npm run build   # run before opening a PR
```

Copy `.env.example` to `.env` and fill in the BE address.

## Demo accounts

The app currently runs on **mock data**, so no BE is needed. Password for all accounts: `Matkhau123`.

| Email | Role |
|---|---|
| `ungvien1@example.com` | Candidate |
| `haivaitro@example.com` | Candidate and Recruiter |
| `admin@example.com` | Admin |

## Building a new screen

1. Open `/mau` while the app is running to see the available components.
2. Copy the closest sample screen:
   - Form: `features/auth/pages/LoginPage.jsx`
   - List: `features/jobs/pages/JobListPage.jsx` and `features/jobs/hooks/useJobs.js`
3. In `src/app/router.jsx`, replace that screen's `<ComingSoonPage />` with your page.
4. When the BE API is ready, change only `services.js`: replace the mock code with the line marked "API thật" (real API).

....