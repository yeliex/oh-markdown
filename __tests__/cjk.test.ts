import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { Processor } from 'oh-markdown';
import { MDComponent } from '@oh-markdown/react';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import toModule from './helpers/toModule.js';

const cases = [
    ['**重要提示：**请注意', '<p><strong>重要提示：</strong>请注意</p>'],
    ['这是**（重点）**说明', '<p>这是<strong>（重点）</strong>说明</p>'],
    ['*重要提示：*请注意', '<p><em>重要提示：</em>请注意</p>'],
    ['请看**“重点”**说明', '<p>请看<strong>“重点”</strong>说明</p>'],
    ['**日本語。**続き', '<p><strong>日本語。</strong>続き</p>'],
    ['**한국어(설명)**입니다', '<p><strong>한국어(설명)</strong>입니다</p>'],
    ['𠮷**（重点）**𠮷', '<p>𠮷<strong>（重点）</strong>𠮷</p>'],
    ['***重要：***继续', '<p><em><strong>重要：</strong></em>继续</p>'],
    ['**[重点：](https://example.com)**继续', '<p><strong><a href="https://example.com">重点：</a></strong>继续</p>'],
    ['这是**重点**说明', '<p>这是<strong>重点</strong>说明</p>'],
    ['English **bold** and *italic*', '<p>English <strong>bold</strong> and <em>italic</em></p>'],
    ['foo_bar_baz', '<p>foo_bar_baz</p>'],
    ['`**重要提示：**请注意`', '<p><code>**重要提示：**请注意</code></p>'],
    ['\\*\\*重点：\\*\\*继续', '<p>**重点：**继续</p>'],
];

describe('CJK 强调兼容', () => {
    const processor = new Processor();

    for (const [markdown, html] of cases) {
        test(`Nodes and HTML: ${markdown}`, async () => {
            const nodes = await processor.toNode(markdown);
            assert.equal(renderToStaticMarkup(createElement(MDComponent, { nodes: nodes.data })), html);
            assert.deepEqual(processor.toNodeSync(markdown), nodes);

            const result = await processor.toHtml(markdown);
            assert.deepEqual(result.data, [{ type: 'html', content: html }]);
            assert.deepEqual(processor.toHtmlSync(markdown), result);
        });

        test(`JSX: ${markdown}`, async () => {
            const result = await processor.toJsx(markdown);
            const component = await toModule(result.data);
            assert.equal(renderToStaticMarkup(createElement(component)), html);
            assert.equal(processor.toJsxSync(markdown).data, result.data);
        });
    }

    test('AST 中产生强调节点', () => {
        const root = processor.parse('**重要：**继续');
        assert.equal(root.children.length, 1);
        const paragraph = root.children[0];
        assert.equal(paragraph.type, 'paragraph');
        assert.equal(paragraph.children.length, 2);
        const [strong, text] = paragraph.children;
        assert.equal(strong.type, 'strong');
        assert.equal(strong.children.length, 1);
        assert.partialDeepStrictEqual(strong.children[0], { type: 'text', value: '重要：' });
        assert.partialDeepStrictEqual(text, { type: 'text', value: '继续' });
    });

    test('代码块保留原文', async () => {
        const result = await processor.toHtml('```text\n**重要：**继续\n```');
        assert.deepEqual(result.data, [{
            type: 'html',
            content: '<pre><code class="language-text">**重要：**继续\n</code></pre>',
        }]);
    });

    test('保留组件、目录与标题处理', async () => {
        const result = await processor.toNode('# 标题\n\n## **注意：**说明\n\n<Card>\n\n**重点：**继续\n\n</Card>', {
            toc: true,
            removeTitle: true,
        });
        assert.equal(result.title, '标题');
        assert.ok(result.toc?.some(item => item.title === '注意：说明'));
        assert.ok(JSON.stringify(result.data).includes('"name":"Card"'));
        assert.ok(JSON.stringify(result.data).includes('"tagName":"strong"'));
    });
});
