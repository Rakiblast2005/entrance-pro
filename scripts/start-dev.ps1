$ErrorActionPreference = "Stop"
npx tsx scripts\inspect-progress-schema.ts
npm run typecheck
npm run dev