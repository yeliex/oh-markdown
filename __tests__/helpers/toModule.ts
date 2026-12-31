import { randomUUID } from 'node:crypto';
import { unlink, writeFile } from 'node:fs/promises';
import type { ComponentType } from 'react';

export default async function toModule(code: string): Promise<ComponentType> {
    const url = new URL(`../context/${randomUUID()}.mjs`, import.meta.url);
    await writeFile(url, code);
    try {
        return (await import(url.href)).default;
    } finally {
        await unlink(url);
    }
}
