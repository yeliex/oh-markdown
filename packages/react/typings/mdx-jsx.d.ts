import * as React from 'react';

// Keep the MDX augmentation out of the published declarations so consumers can supply their own.
declare module 'mdx/types.js' {
    export import JSX = React.JSX;
}
