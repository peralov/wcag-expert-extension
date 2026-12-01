# Contributing to WCAG Expert

Thanks for considering a contribution. This guide describes the current codebase and development workflow. WCAG Expert is an accessibility review aid; automated findings and custom heuristics must not be presented as proof of WCAG conformance.

## Set up a local build

You need Node.js, Corepack, Yarn 4.6.0, and Chrome.

```bash
git clone https://github.com/peralov/wcag-expert.git
cd wcag-expert
corepack enable
yarn install
yarn build
```

Load the generated `dist/` directory in Chrome:

1. Open `chrome://extensions/` and enable **Developer mode**.
2. Select **Load unpacked** and choose this project's `dist/` directory.
3. After rebuilding, select **Reload** for the extension on that page.

For iterative work, `yarn dev` runs Vite in build watch mode and updates `dist/` as source files change. Reload the unpacked extension after changes when needed. The extension must be loaded in Chrome to exercise its injection and messaging behavior; Vite's preview server is not a substitute for loading it as an extension.

## Validate a change

Run the available static checks and build:

```bash
yarn check
yarn build
```

There is currently no automated test runner or test suite. For a manual browser check, serve the included fixture:

```bash
python3 -m http.server 8000 --directory test-pages
```

Open `http://localhost:8000/wcag-issues.html`, click the WCAG Expert toolbar icon, and check the changed behavior. The fixture contains intentional accessibility issues, including missing image alternatives and form labels. Also check a page with no known issues when changing summaries, filters, or empty states. For UI or interaction changes, verify that selecting a finding highlights the corresponding page element, Inspect mode can select an element, rescanning works, and closing the panel removes its overlay.

## Where to make changes

| Area | Location |
| --- | --- |
| Extension manifest and static assets | `public/` |
| Toolbar handling and message routing | `src/background/sw.ts` |
| Page lifecycle, scan orchestration, selection | `src/content/index.ts` |
| Page overlay, highlight, Inspect mode | `src/content/overlay/` |
| axe-core phases and result normalization | `src/content/scan/axeRunner.ts`, `src/content/scan/normalize.ts` |
| Additional DOM checks | `src/content/scan/rules/` |
| WCAG references and remediation guidance | `src/knowledge/guidance.ts` |
| Vue panel and its state | `src/ui/` |
| Shared scan and extension message types | `src/ui/types.ts` |
| Manual accessibility fixture | `test-pages/` |

At runtime, the service worker injects the content script and styles into the active tab. The content script mounts the panel in an extension-origin iframe, runs checks against the page, and communicates with the Vue UI through typed Chrome runtime ports routed by the service worker.

## Add or change a native accessibility rule

Native DOM rules run before axe-core to provide early findings. A rule is a function that returns a `RuleViolation` or `null`; a rule that produces multiple violations can return an array when registered through the matching array helper.

1. Add the rule under the closest category in `src/content/scan/rules/` and export it from that category's `index.ts`.
2. Register it in `src/content/scan/rules/index.ts` so `runAllRules()` invokes it.
3. Return the existing `RuleViolation` shape: a stable `ruleId`, concise `help`, `description`, impact, and affected nodes with their `element`, selector `target`, and `failureSummary`. Use the shared `getSelector()` utility for targets.
4. Add or update its mapping in `src/knowledge/guidance.ts`: category, applicable WCAG criteria, remediation guidance, and help URL/title where the existing maps support a custom value. Only associate criteria that the check actually addresses.
5. If axe-core reports the same issue, add the axe rule ID to `QUICK_CHECK_RULES` in `src/content/scan/axeRunner.ts` to avoid duplicate findings.
6. Add a focused example to `test-pages/wcag-issues.html` and validate it manually in Chrome.

Prefer checks that can be stated objectively. If a check is heuristic or context-dependent, describe that uncertainty in the finding and guidance rather than treating it as a definitive failure.

## Change the extension message flow

Messages are a discriminated union in `src/ui/types.ts`. When adding or changing a message, update the type and each relevant sender/receiver in the UI, content script, or background service worker. Preserve the tab association and handle the message in the appropriate `switch` statement. Keep page DOM work in the content script; the UI runs inside the extension iframe.

## General contribution expectations

- Keep changes focused and follow nearby TypeScript, Vue, and SCSS patterns.
- Use the existing shared types and utilities instead of introducing parallel shapes or selector logic.
- Keep the lockfile in sync when changing dependencies; avoid adding a dependency for functionality already available in the platform or project.
- Keep user-facing claims aligned with what the code can detect. Human review is still required for accessibility.
- Update the README or this guide when a user workflow, build step, or contributor workflow changes.
- Keep contributions compatible with the GNU GPL v3-only license in `LICENSE`.

## Documentation notes

The root [README](./README.md) is the user-facing overview. Files in `instructions/` are supplemental implementation notes, and some describe the original design rather than current behavior. When they disagree with the source, package scripts, or this guide, follow the current code and configuration; update the relevant note when you change that area.
