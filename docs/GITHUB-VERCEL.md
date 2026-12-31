# GitHub + Vercel deployment

1. Upload the contents of the project folder to the GitHub repository root.
2. Import that repository in Vercel.
3. Use Node.js 20+, install command `npm install`, build command `npm run build`, output directory `dist`.
4. GitHub Actions runs `npm test` and `npm run build` on pushes and pull requests.
5. Keep private keys out of source control. The included assistant is local/rule-based and currently uses no API.

See the root README for supported Pawn syntax and known limitations.
