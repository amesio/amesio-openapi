/* @ts-self-types="./compact.d.ts" */

/*
 * Copyright (c) Amesio <support@amesio.com>
 */

import document from './descriptions/latest-compact.json' with { type: 'json' };

/** The public Amesio API, shared schemas under `components`, referenced with `$ref` (`descriptions/latest-compact.json`). */
export const compactDescription = document;
