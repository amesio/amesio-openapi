/*
 * Copyright (c) Amesio <support@amesio.com>
 */

/**
 * The public Amesio API as an OpenAPI 3.1 document, with shared schemas under
 * `components`, referenced with `$ref`: smaller than `@amesio/openapi`'s, for
 * tools that resolve references. `compactDescription` is the parsed
 * `descriptions/latest-compact.json`.
 *
 * ```ts
 * import { compactDescription } from '@amesio/openapi/compact';
 *
 * console.log(Object.keys(compactDescription.components?.schemas ?? {}).length);
 * ```
 *
 * @module
 */

import type { OpenApiDocument } from './index.js';

/** The public Amesio API, shared schemas under `components`, referenced with `$ref` (`descriptions/latest-compact.json`). */
export declare const compactDescription: OpenApiDocument;
