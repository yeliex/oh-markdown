import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { Processor } from 'oh-markdown';

describe('Parse', () => {
    test('should parse', () => {
        const processor = new Processor();
        const result = processor.parse('# Hello World');

        assert.equal(result.type, 'root');
        assert.equal(result.children.length, 1);
        const heading = result.children[0];
        assert.equal(heading.type, 'heading');
        assert.equal(heading.depth, 1);
        assert.partialDeepStrictEqual(heading.children[0], { type: 'text', value: 'Hello World' });
    });

    for (const [type, fence] of [['yaml', '---'], ['toml', '+++']]) {
        test(`should parse front-matter ${type}`, () => {
            const result = new Processor().parse(`${fence}\nmatter: front\n${fence}\n\n# Hello World`);
            assert.equal(result.type, 'root');
            assert.partialDeepStrictEqual(result.children[0], { type, value: 'matter: front' });
            const heading = result.children[1];
            assert.equal(heading.type, 'heading');
            assert.equal(heading.depth, 1);
            assert.partialDeepStrictEqual(heading.children[0], { type: 'text', value: 'Hello World' });
        });
    }
});
