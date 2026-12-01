# WCAG Expert

WCAG Expert is a Chrome extension for inspecting accessibility issues on the page currently open in Chrome. It combines axe-core checks with additional DOM checks, then lets you inspect affected elements in context.

It is an automated review aid. It does not certify that a page conforms to WCAG and does not replace keyboard, screen reader, visual, or user testing.

## What it does

- Opens an in-page inspection panel when you click the extension toolbar icon.
- Runs fast DOM checks first, then axe-core checks and a separate color-contrast check.
- Checks axe-core tags for WCAG 2.0, 2.1, and 2.2 at Levels A, AA, and AAA. Some additional checks are WCAG-informed heuristics.
- Groups findings by affected element and impact, with rule details, remediation guidance, and links to standards documentation.
- Highlights an element when you select it from the findings or use Inspect mode on the page.
- Detects many single-page application URL changes and can rescan automatically.
- Shows a JSON preview of the current scan result in the panel.

The panel currently docks on the right and shifts the page content to make room. It is an extension iframe injected into the page, not Chrome's native Side Panel.

## Current scope and limitations

- Scans the active page only; it does not crawl a whole site.
- Automated checks cannot determine every accessibility issue or fully judge context-dependent content such as whether alternative text is appropriate.
- Findings can include false positives or require human review.
- The Export action currently displays JSON in the panel; it does not download a file.
- Page analysis and scan results are processed in the browser. The extension code does not upload page content or send telemetry. The interface currently loads Roboto fonts from Google Fonts, which makes requests to Google when the panel opens.
- Chrome-internal pages and other restricted browser surfaces cannot be inspected.

## Install from source

Requirements: Chrome and Yarn 4 (via Corepack).

~~~bash
git clone https://github.com/peralov/wcag-expert.git
cd wcag-expert
corepack enable
yarn install
yarn build
~~~

To load the extension:

1. Open chrome://extensions/.
2. Turn on **Developer mode**.
3. Select **Load unpacked**.
4. Choose the generated dist/ directory.

## Use

1. Open a web page you want to inspect.
2. Click the WCAG Expert toolbar icon. The panel opens and starts a scan.
3. Select a finding to highlight its element and review its details.
4. Choose **Inspect** to point to an element on the page and review its findings.
5. Use the impact filters to narrow the affected-elements list.
6. Choose **Export** to display the current result as JSON in the panel.

The **Auto** control enables or disables automatic rescanning after detected page URL changes. When it is off, the panel shows a page-changed prompt with a Rescan action.

## Development

~~~bash
yarn dev          # Build in watch mode
yarn build        # Production build
yarn preview      # Serve built files; use Load unpacked to run the extension
yarn lint         # Run ESLint
yarn stylelint    # Run Stylelint on SCSS
yarn check        # Run ESLint and Stylelint
~~~

test-pages/wcag-issues.html is a manual page fixture with accessibility examples. The project does not currently define an automated test command or test suite.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for contributor setup, the current architecture, manual validation steps, and guidance for adding accessibility rules. The detailed files in `instructions/` are supplemental notes and may describe earlier implementation details.

## Project structure

~~~text
public/
  manifest.json             Chrome extension manifest
src/
  background/sw.ts          Service worker and message routing
  content/
    index.ts                Content-script lifecycle and scan orchestration
    overlay/                 In-page panel, highlighting, and Inspect mode
    scan/
      axeRunner.ts           axe-core scan phases
      normalize.ts           Scan results and DOM node mapping
      rules/                 Additional DOM accessibility checks
  knowledge/guidance.ts      Rule categories and remediation guidance
  ui/
    App.vue                  Vue panel application
    components/              Panel sections
    state/store.ts           Panel state
    styles/                  SCSS
test-pages/                  Manual accessibility fixtures
~~~

## Privacy

The inspection code runs in the browser on the active page. It does not send page content or scan results to a WCAG Expert server. Opening the interface requests its Roboto fonts from Google Fonts. The JSON preview may contain the page URL and title, element selectors, snippets, and finding details.

## Author

Copyright © 2026 Filip Peralov. Contact: [fperalov@gmail.com](mailto:fperalov@gmail.com) · [GitHub @peralov](https://github.com/peralov)

## License

GNU General Public License v3.0 only (GPL-3.0-only; see LICENSE).
