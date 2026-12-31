# Oh! Markdown~
parse and recompile markdown for render by js, support jsx, dom-tree or html.

## Install
```bash
pnpm add oh-markdown
# OR
npm install oh-markdown --save
```

## Development

Use Node.js 24 to develop, build, and publish the packages. Enable Corepack and run these commands from the repository root:

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm test
```

The workspace uses TypeScript 7 for type checking. Each package emits ESM and type declarations to `es/` through pkgroll, which uses `@typescript/typescript6` to bundle declarations.
`pnpm test` builds both packages, checks the parser, renderer, and test projects with `tsc -b`, and runs the tests with `node:test`.
`tsx` maps the package imports to source files for unit tests. A separate Node.js process tests the built package entry points.
`pnpm clean` removes the build output.

## Upgrading to version 2

Both published packages require Node.js 20.19 or later. The parser uses MDX 3.2 and unified 11.
Upgrade `oh-markdown` and `@oh-markdown/react` together and use `@mdx-js/react@^3.2.0`.
The app and renderer must share one copy of `@mdx-js/react` for custom component mappings to take effect.
The renderer requires React 18 or later. Its optional type peer supports `@types/react` 18.2.9 through 18.x and 19.x.
For React 19 with TypeScript, add `@types/mdx` as a dev dependency of your app and follow the [MDX JSX type setup](https://mdxjs.com/docs/getting-started/#types).
Keep any existing MDX JSX declaration in your app.
The parser treats import/export statements and JavaScript expressions in Markdown as text and retains the existing restrictions on component attributes.
