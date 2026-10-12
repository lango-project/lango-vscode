function rangeFor(vscode, diagnostic) {
    const start = diagnostic.span?.start ?? { line: 1, column: 1 };
    const end = diagnostic.span?.end ?? start;
    return new vscode.Range(
        Math.max(0, start.line - 1),
        Math.max(0, start.column - 1),
        Math.max(0, end.line - 1),
        Math.max(0, end.column - 1),
    );
}

function severityFor(vscode, severity) {
    if (severity === "warning") return vscode.DiagnosticSeverity.Warning;
    if (severity === "information") return vscode.DiagnosticSeverity.Information;
    if (severity === "hint") return vscode.DiagnosticSeverity.Hint;
    return vscode.DiagnosticSeverity.Error;
}

module.exports = { rangeFor, severityFor };
