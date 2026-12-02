# Landing page analytics

How analytics is wired on the public landing page, for debugging without reading page source.

## What is tracked

- Pageviews, via the Google Tag Manager container `GTM-PWW7GCZG`.
- One custom event, `download_click`, fired when a visitor clicks a `.dmg` download link.

The page ships inert: until the GTM container has the GA4 tag configured and a version is published, no pageview and no event reaches any report.

## Where the code lives

- `site/index.html` — GTM loader script in `<head>`, the GTM `<noscript>` iframe right after `<body>`, and a `<script src="analytics.js" defer>` tag.
- `site/analytics.js` — a single delegated `click` listener on `document`.

## How a download link is marked up

Every download link carries `data-download="<placement>"`. The listener only fires when
the value is one of `nav`, `hero` or `closing`.

Convention: a new download link that does not carry `data-download` with one of those values
will not be tracked. Adding a link means adding the attribute.

## The event contract

| Event | Parameter | Type | Values / notes |
|---|---|---|---|
| `download_click` | `placement` | string | one of `nav` \| `hero` \| `closing` |

- The `dataLayer` push itself carries only the placement value and reads no cookie values. The Google tag, once it loads, is a third-party request: Google's own collection (IP address, user agent, its own cookies) is governed by Google's terms, not by page code.
- If the visitor's browser blocks the tag, nothing is delivered: the push still happens
  into `dataLayer`, no error is thrown, and the download still starts.

## Why not `file_download`

GA4 enhanced measurement already records `.dmg` link clicks as `file_download`.
Using the distinct event name `download_click` avoids double counting.
If both are on, you will see two event names in reports — that is expected, not a bug.

## What must be configured in Google Tag Manager and GA4

1. A GA4 property and a web stream; note its G- measurement ID from the GA4 web stream.
2. A Google tag (GA4) in the container, firing on All Pages.
3. A Custom Event trigger where `{{Event}} equals download_click`.
4. A Data Layer Variable named `placement` with Data Layer Version 2.
5. A GA4 Event tag named `download_click`, passing `placement`.
6. Register `placement` as an event-scoped custom dimension in GA4 Admin —
   otherwise the parameter never appears in reports.
7. Decide whether enhanced measurement "File downloads" stays on (see `file_download` above).
8. Publish a container version.

## How to verify

1. Run Tag Assistant preview against the live page.
2. Click each of the three download buttons and confirm a `download_click` event with
   the right `placement` (`nav`, `hero`, `closing`).
3. Then check GA4 DebugView or Realtime.
4. Cross-check totals against the GitHub Releases download counter.

## Deploy note

The page is published by GitHub Actions from `site/` on any push to `main` that touches
`site/**`, so a merge is a deploy.
