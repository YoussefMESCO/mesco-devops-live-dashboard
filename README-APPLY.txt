Replace the matching files in your repository with these files.

Then run:
  npm install
  npm run build

If the build succeeds:
  git checkout -b feature/date-period-filter
  git add app/page.tsx app/components/PeriodFilter.tsx app/api/analytics/route.ts lib/period.ts lib/azure-devops.ts
  git commit -m "Add date and monthly report filters"
  git push -u origin feature/date-period-filter

Open a pull request, merge it, and let Vercel deploy the main branch.
