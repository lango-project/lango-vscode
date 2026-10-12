const assert = require("node:assert/strict");
const test = require("node:test");
const { rangeFor, severityFor } = require("../src/diagnostics.cjs");

const vscode = {
    Range: class Range {
        constructor(startLine, startCharacter, endLine, endCharacter) {
            Object.assign(this, { startLine, startCharacter, endLine, endCharacter });
        }
    },
    DiagnosticSeverity: { Error: 0, Warning: 1, Information: 2, Hint: 3 },
};

test("maps one-based Lango spans to zero-based VS Code ranges", () => {
    assert.deepEqual(
        rangeFor(vscode, { span: { start: { line: 3, column: 4 }, end: { line: 3, column: 9 } } }),
        new vscode.Range(2, 3, 2, 8),
    );
    assert.equal(severityFor(vscode, "error"), vscode.DiagnosticSeverity.Error);
    assert.equal(severityFor(vscode, "warning"), vscode.DiagnosticSeverity.Warning);
});
