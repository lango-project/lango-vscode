# Changelog

## 0.1.7

* Bundle compiler 0.1.17 for multiline record arrays, scoped localization and verbose logging.
* Indent multiline array openings and dedent closing array/map delimiters.
* Highlight translation, locale formatting, XML parsing and Decimal conversion calls.
* Verify current diagnostics and formatting, including the removal of internal phase names.

## 0.1.6

* Keep Enter for inserting new lines and disable word-based suggestions in Lango files.
* Indent top-level function and method bodies by four spaces.
* Set explicit block indentation, retaining two-space switch and Promise clauses.
* Use four-space indentation defaults without automatic indentation detection.

## 0.1.5

* Highlight explicit getter/setter markers and indent accessor declarations.
* Bundle compiler 0.1.15 for accessor diagnostics and formatting.
* Test valid accessor syntax, marker preservation, and incorrect reads/writes.

## 0.1.4

* Highlight `chain`, `then`, and the explicit `@this` receiver.
* Support constructor signatures in class-header indentation.
* Indent separate Promise chain clauses and callback bodies by two spaces each.
* Update the bundled compiler to 0.1.12 for constructor signatures and Promise chain blocks.

## 0.1.3

* Highlight JavaScript imports, including host global imports, and `assert`.
* Highlight expressions inside interpolated and multiline strings.
* Update compiler support for host imports, multiline captures, and numeric addition.

## 0.1.0

* Initial Lango language support.
