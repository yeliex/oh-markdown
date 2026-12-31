import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { createContext, createElement, forwardRef, memo, useContext } from 'react';
import { MDComponent } from '@oh-markdown/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Processor } from 'oh-markdown';
import toModule from './helpers/toModule.js';

describe('依赖升级兼容性', () => {
    const processor = new Processor();

    for (const [name, Widget] of [
        ['function', () => createElement('span', null, 'Widget')],
        ['memo', memo(() => createElement('span', null, 'Widget'))],
        ['forwardRef', forwardRef<HTMLSpanElement>((_, ref) => createElement('span', { ref }, 'Widget'))],
    ] as const) {
        test(`React 19 renders mapped ${name} components`, () => {
            const nodes = processor.toNodeSync('<Widget />').data;
            const html = renderToStaticMarkup(createElement(MDComponent, { nodes, components: { Widget } }));
            assert.equal(html, '<span>Widget</span>');
        });
    }

    test('passes the mapped context provider value to its children', () => {
        const Theme = createContext('light');
        const Label = () => createElement('span', null, useContext(Theme));
        const nodes = processor.toNodeSync('<Theme value="dark"><Label /></Theme>').data;
        const components = { Theme: Theme.Provider, Label };
        assert.equal(renderToStaticMarkup(createElement(MDComponent, { nodes, components })), '<span>dark</span>');
    });

    for (const path of ['__proto__', 'constructor.prototype']) {
        test(`Custom properties cannot modify the prototype through ${path}`, t => {
            t.after(() => { Reflect.deleteProperty(Object.prototype, 'ohMarkdownPolluted'); });
            processor.toNodeSync(`# Title {${path}.ohMarkdownPolluted=yes}`);
            assert.equal(Reflect.get(Object.prototype, 'ohMarkdownPolluted'), undefined);
        });
    }

    for (const content of [
        'export const value = (globalThis.ohMarkdownExecuted = true)',
        '{globalThis.ohMarkdownExecuted = true}',
        'import component from "unavailable-module"',
    ]) {
        test(`JSX treats restricted syntax as text: ${content}`, async t => {
            t.after(() => { Reflect.deleteProperty(globalThis, 'ohMarkdownExecuted'); });
            const result = processor.toJsxSync(content);
            const component = await toModule(result.data);
            const html = renderToStaticMarkup(createElement(component));
            assert.ok(html.includes(content.replaceAll('"', '&quot;')));
            assert.equal(Reflect.get(globalThis, 'ohMarkdownExecuted'), undefined);
        });
    }

    test('仍拒绝组件属性中的调用表达式和展开表达式', () => {
        assert.throws(() => processor.toNodeSync('<Widget value={run()} />'));
        assert.throws(() => processor.toNodeSync('<Widget {...props} />'));
    });

    for (const [fence, content] of [
        ['---', 'title: Example\ncount: 3\nnested:\n  enabled: true'],
        ['+++', 'title = "Example"\ncount = 3\n[nested]\nenabled = true'],
    ]) {
        test(`Preserves nested ${fence} front matter values`, () => {
            const result = processor.toNodeSync(`${fence}\n${content}\n${fence}\n\n# Heading`);
            // TOML tables have null prototypes. Compare the parsed values across both formats.
            assert.deepEqual(structuredClone(result.meta), { title: 'Example', count: 3, nested: { enabled: true } });
            assert.equal(result.title, 'Heading');
        });
    }

    test('GFM 表格、任务列表和脚注仍可输出 HTML', () => {
        const result = processor.toHtmlSync('| A | B |\n| - | - |\n| 1 | 2 |\n\n- [x] done\n\nText[^a]\n\n[^a]: Note');
        assert.equal(result.data.length, 1);
        const [html] = result.data;
        assert.equal(html.type, 'html');
        assert.match(html.content, /<table>/);
        assert.match(html.content, /type="checkbox"/);
        assert.match(html.content, /data-footnotes/);
    });

    test('保留 JSX、禁用 provider 和调试输出选项', () => {
        assert.match(processor.toJsxSync('# Title', { jsx: 'preserve' }).data, /<[\w.]+ id="title">/);
        assert.ok(!processor.toJsxSync('# Title', { provider: false }).data.includes('@mdx-js/react'));
        assert.match(new Processor({ debug: true }).toJsxSync('# Title').data, /jsx-dev-runtime/);
    });

    test('JSX 元数据中的 __proto__ 使用普通属性语义', () => {
        const result = processor.toJsxSync('---\npayload:\n  __proto__:\n    polluted: yes\n---\n\n# Title');
        assert.ok(result.data.includes('["__proto__"]'));
    });
});
