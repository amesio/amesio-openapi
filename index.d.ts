/*
 * Copyright (c) Amesio <support@amesio.com>
 */

/**
 * The public Amesio API as an OpenAPI 3.1 document, with every schema written
 * out in place: `description` is the parsed `descriptions/latest.json`.
 * `@amesio/openapi/compact` exports the same document with shared schemas
 * under `components`, referenced with `$ref`.
 *
 * ```ts
 * import { description } from '@amesio/openapi';
 *
 * for (const [path, item] of Object.entries(description.paths ?? {})) {
 *   console.log(path, Object.keys(item));
 * }
 * ```
 *
 * @module
 */

/** A vendor extension: a key that starts with `x-`, such as `x-amesio-scope`. */
export type Extensions = {
  [key: `x-${string}`]: unknown;
};

/** A reference to an object elsewhere in the document, such as `#/components/schemas/Item14`. */
export interface Reference {
  $ref: string;
  summary?: string;
  description?: string;
}

/** A JSON Schema (draft 2020-12, the dialect OpenAPI 3.1 uses), with the keywords this document writes typed. */
export interface Schema {
  $ref?: string;
  $id?: string;
  $schema?: string;
  title?: string;
  description?: string;
  type?: string | string[];
  format?: string;
  enum?: unknown[];
  const?: unknown;
  default?: unknown;
  examples?: unknown[];
  deprecated?: boolean;
  readOnly?: boolean;
  writeOnly?: boolean;
  properties?: Record<string, Schema>;
  required?: string[];
  additionalProperties?: Schema | boolean;
  items?: Schema;
  prefixItems?: Schema[];
  minItems?: number;
  maxItems?: number;
  uniqueItems?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  minimum?: number;
  maximum?: number;
  exclusiveMinimum?: number;
  exclusiveMaximum?: number;
  multipleOf?: number;
  allOf?: Schema[];
  anyOf?: Schema[];
  oneOf?: Schema[];
  not?: Schema;
  /** Any other keyword, `x-` extensions included. */
  [keyword: string]: unknown;
}

/** Where the API lives: `https://api.amesio.com`, with no path of its own. */
export interface Server extends Extensions {
  url: string;
  description?: string;
  variables?: Record<string, ServerVariable>;
}

/** A substitutable part of a server URL. */
export interface ServerVariable extends Extensions {
  default: string;
  enum?: string[];
  description?: string;
}

/** Who maintains the API. */
export interface Contact extends Extensions {
  name?: string;
  url?: string;
  email?: string;
}

/** The licence the document states (Apache-2.0). */
export interface License extends Extensions {
  name: string;
  identifier?: string;
  url?: string;
}

/** The document's metadata; `version` is the API version, `1`. */
export interface Info extends Extensions {
  title: string;
  version: string;
  summary?: string;
  description?: string;
  termsOfService?: string;
  contact?: Contact;
  license?: License;
}

/** A link to the human-readable documentation. */
export interface ExternalDocumentation extends Extensions {
  url: string;
  description?: string;
}

/** A group of operations: one per API resource. */
export interface Tag extends Extensions {
  name: string;
  description?: string;
  externalDocs?: ExternalDocumentation;
}

/** One example value. */
export interface Example extends Extensions {
  summary?: string;
  description?: string;
  value?: unknown;
  externalValue?: string;
}

/** How one property of a multipart or form body is encoded. */
export interface Encoding extends Extensions {
  contentType?: string;
  headers?: Record<string, Header | Reference>;
  style?: string;
  explode?: boolean;
  allowReserved?: boolean;
}

/** A body's schema for one media type, such as `application/json`. */
export interface MediaType extends Extensions {
  schema?: Schema;
  example?: unknown;
  examples?: Record<string, Example | Reference>;
  encoding?: Record<string, Encoding>;
}

/** One input of an operation: a path, query, header or cookie value. */
export interface Parameter extends Extensions {
  name: string;
  in: 'path' | 'query' | 'header' | 'cookie';
  description?: string;
  required?: boolean;
  deprecated?: boolean;
  allowEmptyValue?: boolean;
  style?: string;
  explode?: boolean;
  allowReserved?: boolean;
  schema?: Schema;
  example?: unknown;
  examples?: Record<string, Example | Reference>;
  content?: Record<string, MediaType>;
}

/** A response header. */
export type Header = Omit<Parameter, 'name' | 'in'>;

/** An operation's request body. */
export interface RequestBody extends Extensions {
  content: Record<string, MediaType>;
  description?: string;
  required?: boolean;
}

/** A follow-up operation a response value leads to. */
export interface Link extends Extensions {
  operationRef?: string;
  operationId?: string;
  parameters?: Record<string, unknown>;
  requestBody?: unknown;
  description?: string;
  server?: Server;
}

/** One answer of an operation. */
export interface Response extends Extensions {
  description: string;
  headers?: Record<string, Header | Reference>;
  content?: Record<string, MediaType>;
  links?: Record<string, Link | Reference>;
}

/** The scopes each scheme needs, by scheme name (`apiKey`, `oauth2`); an empty list needs none. */
export type SecurityRequirement = Record<string, string[]>;

/**
 * One operation: its id (`client.v1.<resource>.<action>`), the credentials it
 * accepts (`security`) and the scope it needs (`x-amesio-scope`).
 */
export interface Operation extends Extensions {
  tags?: string[];
  summary?: string;
  description?: string;
  externalDocs?: ExternalDocumentation;
  operationId?: string;
  parameters?: (Parameter | Reference)[];
  requestBody?: RequestBody | Reference;
  responses?: Record<string, Response | Reference>;
  callbacks?: Record<string, Record<string, PathItem> | Reference>;
  deprecated?: boolean;
  security?: SecurityRequirement[];
  servers?: Server[];
}

/** The operations of one path, by lower-case HTTP method. */
export interface PathItem extends Extensions {
  $ref?: string;
  summary?: string;
  description?: string;
  get?: Operation;
  put?: Operation;
  post?: Operation;
  delete?: Operation;
  options?: Operation;
  head?: Operation;
  patch?: Operation;
  trace?: Operation;
  servers?: Server[];
  parameters?: (Parameter | Reference)[];
}

/** The scopes an OAuth 2.0 flow grants, by name, with what each allows. */
export type OAuthScopes = Record<string, string>;

/** The OAuth 2.0 flows a scheme supports; Amesio's is the authorization code flow, with PKCE. */
export interface OAuthFlows extends Extensions {
  authorizationCode?: {
    authorizationUrl: string;
    tokenUrl: string;
    refreshUrl?: string;
    scopes: OAuthScopes;
  };
  clientCredentials?: {
    tokenUrl: string;
    refreshUrl?: string;
    scopes: OAuthScopes;
  };
  implicit?: {
    authorizationUrl: string;
    refreshUrl?: string;
    scopes: OAuthScopes;
  };
  password?: {
    tokenUrl: string;
    refreshUrl?: string;
    scopes: OAuthScopes;
  };
}

/** A way to authenticate: a workspace API key (`apiKey`) or an app's OAuth 2.0 token (`oauth2`). */
export type SecurityScheme = Extensions & {
  description?: string;
} & (
  | {
    type: 'apiKey';
    name: string;
    in: 'query' | 'header' | 'cookie';
  }
  | {
    type: 'http';
    scheme: string;
    bearerFormat?: string;
  }
  | {
    type: 'mutualTLS';
  }
  | {
    type: 'oauth2';
    flows: OAuthFlows;
  }
  | {
    type: 'openIdConnect';
    openIdConnectUrl: string;
  }
);

/** The objects operations share by reference. */
export interface Components extends Extensions {
  schemas?: Record<string, Schema>;
  responses?: Record<string, Response | Reference>;
  parameters?: Record<string, Parameter | Reference>;
  examples?: Record<string, Example | Reference>;
  requestBodies?: Record<string, RequestBody | Reference>;
  headers?: Record<string, Header | Reference>;
  securitySchemes?: Record<string, SecurityScheme | Reference>;
  links?: Record<string, Link | Reference>;
  callbacks?: Record<string, Record<string, PathItem> | Reference>;
  pathItems?: Record<string, PathItem | Reference>;
}

/** An OpenAPI 3.1 document. */
export interface OpenApiDocument extends Extensions {
  openapi: string;
  info: Info;
  jsonSchemaDialect?: string;
  servers?: Server[];
  paths?: Record<string, PathItem>;
  webhooks?: Record<string, PathItem | Reference>;
  components?: Components;
  security?: SecurityRequirement[];
  tags?: Tag[];
  externalDocs?: ExternalDocumentation;
}

/** The public Amesio API, every schema written out in place (`descriptions/latest.json`). */
export declare const description: OpenApiDocument;
