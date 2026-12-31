import { describe, test } from 'node:test';
import { Processor } from 'oh-markdown';

describe('Output as Node', () => {
    const processor = new Processor();

    test('should output node', async t => {
        const result = await processor.toNode(
            `# Hello World

## sub

- 1
- 2

`,
        );

        t.assert.snapshot(result);
    });

    test('should support HTML tag', async t => {
        const result = await processor.toNode(
            `# Hello World

<test string="string" number={1} array={[1, 'string', {obj: true}]} object={{obj: true}} />
`,
        );

        t.assert.snapshot(result);
    });

    test('should support HTML tag with children', async t => {
        const result = await processor.toNode(
            `# Hello World

<test>
children content
</test>
`,
        );

        t.assert.snapshot(result);
    });

    test('should support HTML tag with children markdown', async t => {
        const result = await processor.toNode(
            `# Hello World

<test>
> blockquote
</test>
`,
        );

        t.assert.snapshot(result);
    });
});
