# Lango for Visual Studio Code

Provides `.lango` syntax highlighting, compiler diagnostics, document
formatting, and Build/Run/Test commands for Lango application projects.

Supports constructor signatures such as `class Counter(initial)` and Promise
`chain` blocks. Put each `then(...)`, `catch(...)`, and `finally` clause on its
own line, two spaces inside the `chain` line; callback bodies use two more spaces.
The bundled compiler handles diagnostics and formatting for these forms.

Explicit accessors such as `Box:value?`, `Box:value!(value)`,
`box.value?` and `box.value! = value` have syntax highlighting and declaration
indentation support. The bundled compiler (0.1.17 or newer) also diagnoses
incorrect accessor reads/writes and preserves the markers during formatting.

The current compiler also supports multiline record arrays, contextual `_()`
translations, `createI18n`, `formatNumber`, `formatDate`, and readonly
`log.verbose?`. Standard conversion and localization calls are highlighted.
Array openings indent on Enter; closing array/map delimiters dedent.

## Editing defaults

Enter starts function and control-block bodies with four additional spaces.
Switch labels and Promise chain clauses use two spaces. Lango files default to
four-space indentation with automatic indentation detection disabled. Enter does
not accept completion suggestions, and word-based suggestions are disabled so
ordinary identifiers are not replaced while starting a new line. These settings
apply only to Lango and can be overridden in VS Code settings.

## Development

The extension requires `@lango-project/lango-js` 0.1.17 or newer. Until that
release is published, development and VSIX packaging can use a tarball created
from the sibling lango-js project:

```sh
cd ../lango-js
npm pack --ignore-scripts --pack-destination /tmp
cd ../lango-vscode
npm install /tmp/lango-project-lango-js-0.1.17.tgz --no-save --package-lock=false --ignore-scripts
```

The VSIX includes the compiler; users installing it do not need a separate
compiler installation. For a fresh registry installation, publish the matching
compiler release first, then run:

```sh
npm install
code .
```

Press `F5` in VS Code to launch an Extension Development Host. Open a Lango
application generated with `lango init` and use the Lango commands.

Run the unit tests with `npm test`. `npm run package:vsix` creates an
installable extension archive for local verification.
