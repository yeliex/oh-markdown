---
"oh-markdown": major
"@oh-markdown/react": major
---

Use pnpm for the workspace and task orchestration, build ESM and declaration files with pkgroll, and run type checks with TypeScript 7.

Upgrade to MDX 3.2, unified 11, and newer Markdown parsing dependencies. MDX 3.2 declares the missing `@types/mdast` dependency so TypeScript can resolve it in pnpm's global virtual store. Compile JSX through the public MDX interface and retain restricted Markdown syntax and CJK emphasis support. Replace lodash.set and update the YAML, TOML, and ESTree utilities.

The minimum supported Node.js version is 20.19. Use `@mdx-js/react@^3.2.0` for the MDX provider. Development and testing use Node.js 24, React 19, `node:test`, `tsx`, Changesets 3, and Husky 9.

The React renderer supports React 18 and 19. React 19 TypeScript projects use the standard MDX JSX type setup in the consuming app. The renderer and parser are released together as version 2.
