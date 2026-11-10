# Lango for Visual Studio Code

Provides `.lango` syntax highlighting, compiler diagnostics, document
formatting, and Build/Run/Test commands for Lango application projects.

Supports constructor signatures such as `class Counter(initial)` and Promise
`chain` blocks. Put each `then(...)`, `catch(...)`, and `finally` clause on its
own line, two spaces inside the `chain` line; callback bodies use two more spaces.
The bundled compiler handles diagnostics and formatting for these forms.

Explicit accessors such as `Box:value?`, `Box:value!(value)`,
`box.value?` and `box.value! = value` have syntax highlighting and declaration
indentation support. The bundled compiler (0.1.15 or newer) also diagnoses
incorrect accessor reads/writes and preserves the markers during formatting.

## Development

The extension uses the published `@lango-project/lango-js` compiler package.

```sh
npm install
code .
```

Press `F5` in VS Code to launch an Extension Development Host. Open a Lango
application generated with `lango init` and use the Lango commands.

Run the unit tests with `npm test`. `npm run package:vsix` creates an
installable extension archive for local verification.
