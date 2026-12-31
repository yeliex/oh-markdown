import { basename, dirname, join } from 'node:path';
import { snapshot } from 'node:test';
import { inspect } from 'node:util';

snapshot.setResolveSnapshotPath((file = '') => join(dirname(file), '__snapshots__', `${basename(file)}.snap`));

// JSON serialization drops undefined fields such as an absent table of contents.
snapshot.setDefaultSnapshotSerializers([
    value => inspect(value, { sorted: true, depth: null, compact: false, maxArrayLength: null, maxStringLength: null }),
]);
