# Lango for Visual Studio Code

Provides `.lango` syntax highlighting, compiler diagnostics, document
formatting, and Build/Run/Test commands for Lango application projects.

## Development

This initial workspace dependency points at `../lango-js` so both repositories
can evolve together before the npm package is published.

```sh
npm install
code .
```

Press `F5` in VS Code to launch an Extension Development Host. Open a Lango
application generated with `lango init` and use the Lango commands.

Run the unit tests with `npm test`. `npm run package:vsix` creates an
installable extension archive for local verification.
