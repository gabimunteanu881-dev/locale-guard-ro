# Locale Guard RO

Catch translation regressions in JSON files before release. Runs locally with Node.js 20+ and no dependencies. No uploads or API keys.

## Try it

From the repository root:

    node check.js examples/en.json examples/ro.json --ro
    node check.js examples/en.json examples/broken.json --ro

The first command reports zero issues. The second exits with code 1 and prints:

    missing "/menu/save"
    placeholders "/menu/welcome"
    romanian-cedilla "/count"
    3 issue(s)

Restore the save key, preserve {{name}} and change fişiere to fișiere. Pass --json for an array of {path, rule} objects. Paths use JSON Pointer syntax. Exit codes are 0 for clean files, 1 for findings and 2 for input or usage errors.

## Coverage

Compare nested objects and arrays by key or index. Detect missing and extra keys, type changes, blank translations and changed placeholder counts or names. Supported forms include {name}, {{ user.id }}, %s, %d, %i, %f, %% and numbered formats like %1$s. Order is ignored, including for unnumbered formats. Enable --ro to flag legacy Romanian cedillas in translated strings, including decomposed characters.

This is a structural check. It cannot assess meaning, parse full ICU messages, detect duplicate JSON keys or validate plural rules. Literal braces may trigger warnings.

## CI and contributions

Run node --test. See .github/workflows/test.yml for a GitHub Actions example. To check your own files, copy check.js into your project and replace the example paths in the workflow. For bug reports include a minimal pair of synthetic JSON files, expected output and Node version. Remove private text before sharing.

## Pe scurt

Rulează comenzile de mai sus din folderul proiectului. Primul fișier este originalul, al doilea este traducerea. Opțiunea --ro semnalează literele ş și ţ cu sedilă. Folosește ș și ț cu virgulă dedesubt. Fișierele rămân pe calculatorul tău.

MIT license.
