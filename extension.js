const vscode = require("vscode");
const { rangeFor, severityFor } = require("./src/diagnostics.cjs");

const compiler = () => import("@lango-project/lango-js");

function toDiagnostic(item) {
    const diagnostic = new vscode.Diagnostic(
        rangeFor(vscode, item),
        item.message,
        severityFor(vscode, item.severity),
    );
    diagnostic.code = item.code;
    diagnostic.source = "lango";
    return diagnostic;
}

function commandFor(name) {
    return async () => {
        const document = vscode.window.activeTextEditor?.document;
        if (!document || document.languageId !== "lango") {
            vscode.window.showErrorMessage("Open a Lango file first.");
            return;
        }
        const terminal = vscode.window.createTerminal({
            name: "Lango",
            cwd: vscode.workspace.workspaceFolders?.[0]?.uri.fsPath,
        });
        terminal.show();
        terminal.sendText(`npm run ${name}`, true);
    };
}

function elseIndentEdit(document, position, character) {
    if (character !== "e") return [];
    const line = document.lineAt(position.line).text;
    const match = /^(\s*)else$/.exec(line);
    if (!match) return [];
    for (let index = position.line - 1; index >= 0; index -= 1) {
        const previous = document.lineAt(index).text;
        if (!previous.trim()) continue;
        const ifMatch = /^(\s*)if\b/.exec(previous);
        if (ifMatch && ifMatch[1].length < match[1].length) {
            const expected = " ".repeat(ifMatch[1].length + 2);
            if (expected !== match[1])
                return [vscode.TextEdit.replace(
                    new vscode.Range(position.line, 0, position.line, match[1].length),
                    expected,
                )];
            return [];
        }
        if (previous.match(/^\s*/)[0].length < match[1].length) break;
    }
    return [];
}

function correctElseIndent(document, line) {
    const edits = elseIndentEdit(document, { line }, "e");
    if (!edits.length) return;
    const workspaceEdit = new vscode.WorkspaceEdit();
    for (const edit of edits)
        workspaceEdit.replace(document.uri, edit.range, edit.newText);
    void vscode.workspace.applyEdit(workspaceEdit);
}

async function activate(context) {
    const diagnostics = vscode.languages.createDiagnosticCollection("lango");
    let scheduled = new Map();
    const update = async (document) => {
        if (document.languageId !== "lango") return;
        try {
            const { diagnose } = await compiler();
            diagnostics.set(
                document.uri,
                diagnose(document.getText(), document.uri.fsPath).map(toDiagnostic),
            );
        } catch (error) {
            vscode.window.showErrorMessage(`Lango diagnostics failed: ${error.message}`);
        }
    };
    const schedule = (document) => {
        clearTimeout(scheduled.get(document.uri.toString()));
        scheduled.set(document.uri.toString(), setTimeout(() => update(document), 200));
    };

    context.subscriptions.push(
        diagnostics,
        vscode.workspace.onDidOpenTextDocument(schedule),
        vscode.workspace.onDidChangeTextDocument((event) => {
            schedule(event.document);
            if (event.document.languageId !== "lango") return;
            for (const change of event.contentChanges)
                correctElseIndent(event.document, change.range.start.line);
        }),
        vscode.workspace.onDidSaveTextDocument(schedule),
        vscode.languages.registerDocumentFormattingEditProvider("lango", {
            async provideDocumentFormattingEdits(document) {
                const { formatSource } = await compiler();
                const formatted = formatSource(document.getText(), document.uri.fsPath);
                const lastLine = document.lineAt(document.lineCount - 1);
                return [vscode.TextEdit.replace(
                    new vscode.Range(0, 0, document.lineCount - 1, lastLine.text.length),
                    formatted,
                )];
            },
        }),
        vscode.languages.registerOnTypeFormattingEditProvider("lango", {
            provideOnTypeFormattingEdits(document, position, character) {
                return elseIndentEdit(document, position, character);
            },
        }, "e"),
        vscode.commands.registerCommand("lango.build", commandFor("build")),
        vscode.commands.registerCommand("lango.run", commandFor("run")),
        vscode.commands.registerCommand("lango.test", commandFor("test")),
    );
    vscode.workspace.textDocuments.forEach(schedule);
}

function deactivate() {}

module.exports = { activate, deactivate };
