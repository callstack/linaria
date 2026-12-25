# CLI

The WyW-in-JS CLI (`@wyw-in-js/cli`) allows you to extract CSS from your source files using a command line.

## Usage

```bash
yarn wyw-in-js [options] <file1> [<fileN>...]
```

Options `-o, --out-dir <dir>` and `-r, --source-root <dir>` __are always required__.

You can also use glob for specifying files to process:

```bash
yarn wyw-in-js -o styles -r src src/component/**/*.js
# or multiple globs
yarn wyw-in-js -o styles -r src src/component/**/*.js src/screens/**/*.js
```

CLI supports adding a `require` or `import` statement for generated CSS file automatically:

```bash
yarn wyw-in-js -o out-dir --source-root src --insert-css-requires dist src/**/*.js
```

where `source-root` is directory with source JS files and `insert-css-requires` has directory with transpiled/compiled JS files.

## Options

* `-o, --out-dir <dir>` (__required__) - Output directory for the extracted CSS files
* `-s, --source-maps` - Generate source maps for the CSS files
* `-r, --source-root <dir>` (__required__) - Directory containing the source JS files
* `-i, --insert-css-requires <dir>` - Directory containing JS files to insert `require` or `import` statements for the CSS files
* `-c, --config <filepath>` - Path to the configuration file. If a relative path is given, it'll be resolved relative to the current working directory.
* `-x, --ignore "<pattern>"` - Pattern of files to ignore. Be sure to wrap with quotes.
* `-m, --modules <type>` - Specifies a type of used imports: `commonjs` (default), `es2015`, `es6`, `esnext` or `native`. `commonjs` inserts `require`, the others insert `import`.
* `-t, --transform` - Replace template tags with evaluated values in the files of `--insert-css-requires` (__works only if `-i, --insert-css-requires` is provided__).

For more options, see the [CLI page of WyW-in-JS](https://wyw-in-js.dev/cli).
