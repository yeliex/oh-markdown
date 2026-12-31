import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Processor } from 'oh-markdown';
import toModule from './helpers/toModule.js';

describe('Output JSX', () => {
    const processor = new Processor();

    test('should stringify react', async () => {
        const result = await processor.toJsx(
            `# Hello World`,
        );

        const component = await toModule(result.data);

        const str = renderToStaticMarkup(createElement(component));

        assert.equal(str, '<h1 id="hello-world">Hello World</h1>');
        assert.equal(result.title, 'Hello World');
    });

    test('should not generate toc default', async () => {
        const result = await processor.toJsx(
            `# Hello World`,
        );

        assert.equal(result.toc, undefined);
    });

    test('should generate toc', async () => {
        const result = await processor.toJsx(
            `# Hello World\n\n## Subtitle`,
            { toc: true },
        );

        assert.deepEqual(result.toc, [
            { id: 'hello-world', level: 1, title: 'Hello World' },
            { id: 'subtitle', level: 2, title: 'Subtitle' },
        ]);
    });
});
