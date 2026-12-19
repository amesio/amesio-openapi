# Amesio OpenAPI

[<img src="https://run.pstmn.io/button.svg" alt="Run In Postman" style="width: 128px; height: 32px;">](https://god.gw.postman.com/run-collection/25195123-36c07bbb-8f7e-4632-baa2-dc79f7113176?action=collection%2Ffork&source=rip_markdown&collection-url=entityId%3D25195123-36c07bbb-8f7e-4632-baa2-dc79f7113176%26entityType%3Dcollection%26workspaceId%3D1b7dfcaa-0316-4beb-b5ce-b0da81c86d43)

The public Amesio API as an [OpenAPI 3.1](https://spec.openapis.org/oas/v3.1.0)
document: every operation, with its parameters, request body, responses,
the credentials it accepts and the scope it needs. It is generated from the
same route definitions as the API and the Amesio SDKs, and republished here
when an operation changes.

- API reference and guides: https://amesio.com/business/docs/api
- Server: `https://api.amesio.com`. Paths carry their version
  (`/v1/...`), so the server address has no path of its own.
- API version: `1` (`info.version`).

## Install

- **npm**: [@amesio/openapi](https://www.npmjs.com/package/@amesio/openapi)

  ```bash
  npm install @amesio/openapi
  ```

- **JSR**: [@amesio/openapi](https://jsr.io/@amesio/openapi)

  ```bash
  npx jsr add @amesio/openapi
  deno add jsr:@amesio/openapi
  ```

## Supported runtimes

- Node.js `>=22.0.0` (the package's `engines`), from npm or JSR.
- Deno 2.x, tested on Deno 2.9.8, from JSR.
- Bun `>=1.3.0`, tested on Bun 1.3.4, from npm.
- Cloudflare Workers, tested on workerd 1.20261216.1, from npm, bundled by Wrangler with no `nodejs_compat` flag.
- Browsers, through your bundler.

## Use it

### Load it in JavaScript or TypeScript

Each entry is an ES module that imports its JSON file with an import
attribute (a bundler must read import attributes). `@amesio/openapi/compact`
exports `compactDescription`, and the JSON files themselves are exports too.

#### Node.js

```typescript node
import { description, type OpenApiDocument } from '@amesio/openapi';
import { compactDescription } from '@amesio/openapi/compact';
import latest from '@amesio/openapi/descriptions/latest.json' with { type: 'json' };

const document: OpenApiDocument = description;

console.log(document.info.version, Object.keys(document.paths ?? {}).length);
console.log(compactDescription.info.title === latest.info.title);
```

Save it as `main.ts` and run `node main.ts` (Node.js 22.18 or later runs
TypeScript directly).

#### Deno

```typescript deno
import { description, type OpenApiDocument } from '@amesio/openapi';
import { compactDescription } from '@amesio/openapi/compact';
import latest from '@amesio/openapi/descriptions/latest.json' with { type: 'json' };

const document: OpenApiDocument = description;

console.log(document.info.version, Object.keys(document.paths ?? {}).length);
console.log(compactDescription.info.title === latest.info.title);
```

```bash
deno run main.ts
```

The descriptions are imported, not read from disk, so Deno needs no
permission.

#### Bun

The Node.js example runs unchanged: `bun add @amesio/openapi`, then
`bun main.ts`.

#### Cloudflare Workers

A worker that serves the description, for a tool that reads it from a URL:

```typescript workerd
import { description } from '@amesio/openapi';

export default {
  fetch(): Response {
    return Response.json(description);
  },
};
```

```bash
npm install @amesio/openapi
npx wrangler deploy
```

Wrangler bundles the description into the worker (it reads import
attributes), with no `nodejs_compat` flag.

### Generate a client

Any OpenAPI 3.1 generator reads it. For example, with
[OpenAPI Generator](https://openapi-generator.tech):

```bash
npx @openapitools/openapi-generator-cli generate \
  -i descriptions/latest.json \
  -g python \
  -o ./amesio-client
```

Or TypeScript types only, with
[openapi-typescript](https://openapi-ts.dev):

```bash
npx openapi-typescript descriptions/latest-compact.json -o ./amesio.d.ts
```

Amesio publishes ready-made SDKs for many languages; check the reference
before generating your own.

### Import into an API client

- **Postman**: Import, then pick `descriptions/latest.json`. Amesio also
  publishes a ready-made collection with the API key already wired:
  https://github.com/amesio/amesio-postman
- **Insomnia**: Import, then pick `descriptions/latest.json`.
- **Bruno, Hoppscotch, Swagger UI, Redoc** and other OpenAPI tools read the
  same file.

### Validate

```bash
npx @redocly/cli lint descriptions/latest.json
```

## Authentication

Each operation lists, under `security`, which credentials it accepts and the
scope it needs. The scopes are enforced: a credential without the scope is
answered `403`.

### Workspace API key (`apiKey` scheme)

Send the key in the `X-API-Key` header:

```bash
curl https://api.amesio.com/v1/auth/whoami \
  -H "X-API-Key: $AMESIO_API_KEY"
```

Create a key in the Amesio console, under Integrations, then Developers, with
only the scopes you need. A key acts for its workspace; it cannot call an
elevated or critical operation (cancelling, moving or approving a booking,
for example) nor one on a person's own data. Those operations list OAuth 2.0
only. Keep the key on a server: never ship it in a browser or a mobile app.

### OAuth 2.0 (`oauth2` scheme)

An installed app (in a workspace, or for one person) sends its access token as
`Authorization: Bearer <token>`. The authorization code flow requires PKCE
with the `S256` method.

| | |
|---|---|
| Authorization URL | `https://amesio.com/connect/install` |
| Token URL (and refresh) | `https://identity.amesio.com/v1/apps/token` |

The scopes an app may request are listed under
`components.securitySchemes.oauth2.flows.authorizationCode.scopes`.

## Operations

| Method | Path | Summary | Scope | Accepts |
|---|---|---|---|---|
| `DELETE` | `/v1/apps/added-events/{externalRef}` | Cancel an event the app added | `addedEvents:cancel` | OAuth 2.0 |
| `PATCH` | `/v1/apps/added-events/{externalRef}` | Change an event the app added | `addedEvents.write` | OAuth 2.0 |
| `GET` | `/v1/auth/whoami` | Get the authenticated user identity | none | API key, OAuth 2.0 |
| `POST` | `/v1/events` | Create a new calendar event | `events.write` | OAuth 2.0 |
| `POST` | `/v1/events/{eventId}/invites` | Invite a user to an event | `events:invite` | OAuth 2.0 |
| `GET` | `/v1/integrations/webhooks` | List all webhook subscriptions | `webhooks.read` | API key, OAuth 2.0 |
| `POST` | `/v1/integrations/webhooks` | Create a webhook subscription | `webhooks.write` | API key, OAuth 2.0 |
| `DELETE` | `/v1/integrations/webhooks/{webhookId}` | Delete a webhook subscription | `webhooks:delete` | API key, OAuth 2.0 |
| `GET` | `/v1/integrations/webhooks/{webhookId}` | Get a webhook subscription by ID | `webhooks.read` | API key, OAuth 2.0 |
| `PATCH` | `/v1/integrations/webhooks/{webhookId}` | Partial update of a webhook subscription | `webhooks.write` | API key, OAuth 2.0 |
| `GET` | `/v1/integrations/webhooks/{webhookId}/deliveries` | List the delivery history of a webhook subscription (paginated) | `webhooks.read` | API key, OAuth 2.0 |
| `POST` | `/v1/integrations/webhooks/{webhookId}/deliveries/{deliveryId}/replay` | Send a past delivery to the subscription again | `webhooks.write` | API key, OAuth 2.0 |
| `POST` | `/v1/integrations/webhooks/{webhookId}/rotate-secret` | Rotate the signing secret of a webhook subscription | `webhooks.write` | API key, OAuth 2.0 |
| `POST` | `/v1/integrations/webhooks/{webhookId}/test` | Send a test delivery to a webhook subscription | `webhooks.write` | API key, OAuth 2.0 |
| `GET` | `/v1/workspaces/{workspaceId}` | Read a single workspace | `workspace.read` | API key, OAuth 2.0 |
| `GET` | `/v1/workspaces/{workspaceId}/bookings` | List bookings for a workspace (paginated) | `bookings.read` | API key, OAuth 2.0 |
| `POST` | `/v1/workspaces/{workspaceId}/bookings` | Book a service for a client | `bookings:create` | OAuth 2.0 |
| `GET` | `/v1/workspaces/{workspaceId}/bookings/{bookingId}` | Read one booking of a workspace by ID | `bookings.read` | API key, OAuth 2.0 |
| `POST` | `/v1/workspaces/{workspaceId}/bookings/{bookingId}/approve` | Approve a workspace booking | `bookings:approve` | OAuth 2.0 |
| `POST` | `/v1/workspaces/{workspaceId}/bookings/{bookingId}/cancel` | Cancel a booking of the workspace | `bookings:cancel` | OAuth 2.0 |
| `POST` | `/v1/workspaces/{workspaceId}/bookings/{bookingId}/check-in` | Check a booking in at the front desk | `bookings:check_in` | OAuth 2.0 |
| `POST` | `/v1/workspaces/{workspaceId}/bookings/{bookingId}/no-show` | Mark a booking as no-show | `bookings:no_show` | OAuth 2.0 |
| `POST` | `/v1/workspaces/{workspaceId}/bookings/{bookingId}/reject` | Reject a workspace booking | `bookings:reject` | OAuth 2.0 |
| `POST` | `/v1/workspaces/{workspaceId}/bookings/{bookingId}/reschedule` | Move a booking to a new range | `bookings:reschedule` | OAuth 2.0 |
| `GET` | `/v1/workspaces/{workspaceId}/bookings/{bookingId}/timeline` | Read the history of a booking | `bookings.read` | API key, OAuth 2.0 |
| `GET` | `/v1/workspaces/{workspaceId}/clients` | List workspace clients | `clients.read` | API key, OAuth 2.0 |
| `POST` | `/v1/workspaces/{workspaceId}/clients` | Create a workspace client | `clients:create` | OAuth 2.0 |
| `DELETE` | `/v1/workspaces/{workspaceId}/clients/{clientId}` | Archive a client | `clients:archive` | API key, OAuth 2.0 |
| `GET` | `/v1/workspaces/{workspaceId}/clients/{clientId}` | Read a workspace client by ID | `clients.read` | API key, OAuth 2.0 |
| `PATCH` | `/v1/workspaces/{workspaceId}/clients/{clientId}` | Change a client | `clients.write` | API key, OAuth 2.0 |
| `GET` | `/v1/workspaces/{workspaceId}/clients/{clientId}/bookings` | List a client's bookings | `clients.read` | API key, OAuth 2.0 |
| `POST` | `/v1/workspaces/{workspaceId}/clients/upsert` | Find a client by email, phone or external reference, and fill it or create it | `clients:create` | OAuth 2.0 |
| `GET` | `/v1/workspaces/{workspaceId}/invoice-summaries` | List a workspace's invoices without the payer (paginated) | `payments.read` | API key, OAuth 2.0 |
| `GET` | `/v1/workspaces/{workspaceId}/invoice-summaries/{invoiceId}` | Get one workspace invoice without the payer | `payments.read` | API key, OAuth 2.0 |
| `GET` | `/v1/workspaces/{workspaceId}/payments` | List a workspace's payments (paginated) | `payments.read` | API key, OAuth 2.0 |
| `GET` | `/v1/workspaces/{workspaceId}/service-types` | List workspace service types | `services.read` | API key, OAuth 2.0 |
| `GET` | `/v1/workspaces/{workspaceId}/service-types/{serviceTypeId}` | Read one service | `services.read` | API key, OAuth 2.0 |
| `GET` | `/v1/workspaces/{workspaceId}/slots` | List the times a service can be booked | `bookings.read` | API key, OAuth 2.0 |
| `GET` | `/v1/workspaces/{workspaceId}/staff` | List the members of a workspace | `staff.read` | API key, OAuth 2.0 |
| `DELETE` | `/v1/workspaces/{workspaceId}/staff/{memberId}/time-off/{externalRef}` | Withdraw time off the app wrote | `staff:remove_time_off` | API key, OAuth 2.0 |
| `PUT` | `/v1/workspaces/{workspaceId}/staff/{memberId}/time-off/{externalRef}` | Write a staff member's time off under the app's own reference | `staff.write` | API key, OAuth 2.0 |
| `GET` | `/v1/workspaces/{workspaceId}/staff/time-off` | List the time off the calling app wrote | `staff.read` | API key, OAuth 2.0 |

## Support

- Reference: https://amesio.com/business/docs/api
- Email: support@amesio.com
- Licence: Apache-2.0 (see `LICENSE`)
