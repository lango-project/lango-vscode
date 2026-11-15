const assert = require("node:assert/strict");
const test = require("node:test");
const { rangeFor, severityFor } = require("../src/diagnostics.cjs");
const configuration = require("../language-configuration.json");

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

test("class headers indent with constructor signatures, inheritance and exports", () => {
    const increase = new RegExp(configuration.indentationRules.increaseIndentPattern);
    for (const header of ["class Kelle(args, margs)", "class Empty()", "class Child(value = defaults()) : Parent", "export class Public(value)", "class Legacy"])
        assert.ok(increase.test(header), header);
    assert.equal(increase.test("value = object.className"), false);
});

test("function declarations enter a four-space body without indenting ordinary calls", () => {
    const increase = new RegExp(configuration.indentationRules.increaseIndentPattern);
    const actionFor = line => configuration.onEnterRules.find(rule => new RegExp(rule.beforeText).test(line))?.action;
    for (const line of ["home(input)", "main(args)", "get-name(input)", "Counter(initial)", "Box:describe(value)", "Box::create(value = defaults())", "home(input) # handler"])
        assert.deepEqual(actionFor(line), { indent: "none", appendText: "    " }, line);
    for (const line of ["    println(value)", 'println("chain")', "    context log", "export home(input)", "# home(input)"])
        assert.equal(increase.test(line), false, line);
});

test("control blocks enter four spaces while switch labels use two", () => {
    const actionFor = line => configuration.onEnterRules.find(rule => new RegExp(rule.beforeText).test(line))?.action;
    for (const line of ["    if ready", "    if !is_string(input.name)", "        if x > 0 # nested", "      else", "    for values as value", "    loop while ready", "    try", "    catch error", "      case 1", "    properties", "    methods"])
        assert.deepEqual(actionFor(line), { indent: "none", appendText: "    " }, line);
    assert.deepEqual(actionFor("    switch value"), { indent: "none", appendText: "  " });
    for (const line of ["    println(input)", "    context log", "    # if ready", '    text = "if ready"', "    options = {"])
        assert.equal(actionFor(line), undefined, line);
});

test("Lango Enter inserts a line and does not accept word-based suggestions", () => {
    const defaults = require("../package.json").contributes.configurationDefaults["[lango]"];
    assert.equal(defaults["editor.wordBasedSuggestions"], "off");
    assert.equal(defaults["editor.acceptSuggestionOnEnter"], "off");
    assert.equal(defaults["editor.detectIndentation"], false);
    assert.equal(defaults["editor.tabSize"], 4);
});

test("accessor declarations indent and markers receive their own highlighting", () => {
    const increase = new RegExp(configuration.indentationRules.increaseIndentPattern);
    for (const line of ["Box:value?", "Box:value!(value)", "Price:$amount!($value)", "Box:display-name?"])
        assert.ok(increase.test(line), line);
    for (const line of ["    box.value! = 3", "    return box.value?", "        value?", "    x != 3", "    box?.value"])
        assert.equal(increase.test(line), false, line);
    const grammar = require("../syntaxes/lango.tmLanguage.json");
    const patterns = grammar.repository.accessors.patterns.map(pattern => new RegExp(pattern.match));
    for (const line of ["Box:value?", "Box:value!(value)", "@value?", "box.$amount! = 3", "box.display-name?", "        value!"])
        assert.ok(patterns.some(pattern => pattern.test(line)), line);
    for (const line of ["box?.value", "box.value != 3", "!box.value"])
        assert.equal(patterns.some(pattern => pattern.test(line)), false, line);
});

test("chain headers and callback clauses indent while continuations dedent", () => {
    const increase = new RegExp(configuration.indentationRules.increaseIndentPattern);
    const decrease = new RegExp(configuration.indentationRules.decreaseIndentPattern);
    for (const line of ["chain fetch(url) then(response)", "return chain fetch(url) then(response)", "pending = chain fetch(url) catch(error)", "@pending = chain fetch(url) then(response)", "chain close() finally", "then(data)", "catch(error)", "finally"])
        assert.ok(increase.test(line), line);
    for (const line of ["then(data)", "catch(error)", "finally"])
        assert.ok(decrease.test(line), line);
    assert.equal(increase.test('println("chain")'), false);
    assert.equal(decrease.test("pending.then(handler)"), false);
});


test("separate chain clauses and bodies enter with two additional spaces", () => {
    const rules = configuration.onEnterRules;
    const actionFor = line => rules.find(rule => new RegExp(rule.beforeText).test(line))?.action;
    for (const line of ["    return chain fetch(url)", "    pending = chain fetch(url)", "    @pending = chain fetch(url)", "    chain fetch(url)", "      then(response)", "      catch(error)", "      finally", "          then(value)"])
        assert.deepEqual(actionFor(line), { indent: "none", appendText: "  " }, line);
    assert.equal(actionFor("    return chain fetch(url) then(response)"), undefined);
    assert.equal(actionFor("    finally"), undefined);
});


test("highlighting includes Promise clauses and the explicit receiver", () => {
    const grammar = require("../syntaxes/lango.tmLanguage.json");
    const keywords = new RegExp(grammar.repository.keywords.patterns[0].match);
    for (const keyword of ["chain", "then", "catch", "finally", "capture", "context", "assert"])
        assert.ok(keywords.test(keyword), keyword);
    const receiver = grammar.patterns.find(pattern => pattern.name === "variable.language.this.lango");
    assert.ok(new RegExp(receiver.match).test("@this"));
});

test("bundled compiler diagnoses and formats current constructor and chain syntax", async () => {
    const { diagnose, formatSource } = await import("@lango-project/lango-js");
    const source = `import js global Promise

export class Counter(initial)
    methods
        run()
        current()

Counter(initial)
    @value = initial

Counter:run()
    return chain Promise/resolve(1)
      then(amount)
        @value = @value + amount
        return current()
      catch(error)
        context log
        log.err(error)
        throw error
      finally
        context log
        log.debug("Finished")

Counter:current()
    return @value
`;
    assert.deepEqual(diagnose(source, "counter.lango"), []);
    assert.equal(formatSource(source, "counter.lango"), source);
});

test("bundled compiler accepts accessors, preserves formatting and diagnoses incorrect access", async () => {
    const { diagnose, formatSource } = await import("@lango-project/lango-js");
    const source = `export main(args)

class Box(initial)
    properties
        value?
        value!

Box(initial)
    @value = initial

Box:value?
    return @value

Box:value!(value)
    @value = value

main(args)
    box = new Box(0)
    box.value! = 333
    return "Value: \${box.value?}"
`;
    assert.deepEqual(diagnose(source, "accessors.lango"), []);
    assert.equal(formatSource(source, "accessors.lango"), source);
    for (const invalid of ["box.value? = 333", "box.value = 333"]) {
        const errors = diagnose(source.replace("box.value! = 333", invalid), "accessors.lango");
        assert.equal(errors[0]?.code, "LNG1274", invalid);
        assert.doesNotMatch(errors[0].message, /__lango_(get|set)__/);
    }
});

test("multiline array openings indent and closing arrays/maps dedent", () => {
    const increase = new RegExp(configuration.indentationRules.increaseIndentPattern);
    const decrease = new RegExp(configuration.indentationRules.decreaseIndentPattern);
    for (const line of ["    rows = [", "    rows = [ # records", "    return [", "    setValue(\"table\", [", "        children: ["])
        assert.ok(increase.test(line), line);
    for (const line of ["    ]", "    ])", "        },", "    }"])
        assert.ok(decrease.test(line), line);
    for (const line of ["    rows = []", "    value = rows[0]", "    # rows = [", '    text = "["'])
        assert.equal(increase.test(line), false, line);
});

test("localization and conversion calls are highlighted without matching object methods", () => {
    const grammar = require("../syntaxes/lango.tmLanguage.json");
    const builtin = new RegExp(grammar.repository.builtins.patterns[0].match);
    for (const line of ['_("Hello ${name}")', 'createI18n(options)', 'formatNumber(amount)', 'formatDate(date)', 'xml2obj(xml)', '$(value)'])
        assert.ok(builtin.test(line), line);
    for (const line of ["object.formatNumber(value)", "module/formatDate(value)", "my-formatNumber(value)", "formatNumberSuffix(value)"])
        assert.equal(builtin.test(line), false, line);
});

test("bundled compiler accepts multiline record arrays and hides internal phase names", async () => {
    const { diagnose, formatSource } = await import("@lango-project/lango-js");
    const source = `export fill(input)

fill(input)
    rows = [
        {
            givenName: "Savas"
            familyName: "Alparslan"
        },
        {
            givenName: "Ada"
            familyName: "Lovelace"
        }
    ]
    return rows
`;
    assert.deepEqual(diagnose(source, "table.lango"), []);
    assert.equal(formatSource(source, "table.lango"), source);
    const errors = diagnose("main(args)\n    value = ???\n", "invalid.lango");
    assert.ok(errors.length > 0);
    for (const error of errors)
        assert.doesNotMatch(error.message, /Faz|Phase/i);
});

test("bundled compiler supports scoped translation, formatting and readonly verbose logging", async () => {
    const { diagnose, formatSource } = await import("@lango-project/lango-js");
    const source = `export main(args)

main(args)
    context log
    context i18n = createI18n({
        locale: "tr-TR"
        timeZone: "Europe/Istanbul"
    })
    name = "Ada"
    if log.verbose?
        log.debug(_("Hello \${name}"))
    return {
        message: _("Hello \${name}")
        number: formatNumber($1234.5)
        date: formatDate("2026-11-10T00:00:00Z")
    }
`;
    assert.deepEqual(diagnose(source, "localized.lango"), []);
    assert.equal(formatSource(source, "localized.lango"), source);
});
