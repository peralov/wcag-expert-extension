# Development Notes

For a current contributor workflow, start with [CONTRIBUTING.md](../CONTRIBUTING.md). The root [README](../README.md) covers installation and use of the extension.

The files in this folder are supplemental implementation notes. Some were written during the original implementation and may contain examples or architectural details that have since changed. Check the current source and `package.json` before relying on a detail; when changing an area, update its note if it remains useful.

| File | Subject |
| --- | --- |
| [general.md](./general.md) | Original project overview and architecture notes |
| [detailed.md](./detailed.md) | Original implementation notes |
| [vue-components.md](./vue-components.md) | Vue component patterns |
| [styling.md](./styling.md) | Styling conventions and examples |
| [typescript.md](./typescript.md) | TypeScript patterns |
| [messaging.md](./messaging.md) | Extension messaging patterns |
| [linting.md](./linting.md) | Lint configuration and available commands |

The current commands are defined in `package.json`:

```bash
yarn dev
yarn build
yarn lint
yarn stylelint
yarn check
```
