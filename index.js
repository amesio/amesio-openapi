/* @ts-self-types="./index.d.ts" */

/*
 * Copyright (c) Amesio <support@amesio.com>
 */

import document from './descriptions/latest.json' with { type: 'json' };

/** The public Amesio API, every schema written out in place (`descriptions/latest.json`). */
export const description = document;
