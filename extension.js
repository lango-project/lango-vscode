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
        vscode.workspace.onDidChangeTextDocument((event) => schedule(event.document)),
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
        vscode.commands.registerCommand("lango.build", commandFor("build")),
        vscode.commands.registerCommand("lango.run", commandFor("run")),
        vscode.commands.registerCommand("lango.test", commandFor("test")),
    );
    vscode.workspace.textDocuments.forEach(schedule);
}

function deactivate() {}

module.exports = { activate, deactivate };
