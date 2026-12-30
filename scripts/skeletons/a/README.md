# Workstream A skeleton measurement

Playwright is not a project dependency. Run with:

```bash
npx --yes playwright@1.51.1 install chromium
npm run build && npm run start -- --port 3000
node scripts/skeletons/a/measure.mjs
node scripts/skeletons/a/cls.mjs
```

`measure.mjs` records bounding boxes of loaded public UI. `cls.mjs` compares skeleton and content heights.
