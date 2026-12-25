# Linting

Linaria styles are linted with [stylelint](https://stylelint.io/) through `@linaria/postcss-linaria`, a custom syntax that lets stylelint read the CSS inside `css` and `styled` tags.

## Installation

Install `stylelint` and `@linaria/stylelint-config-standard-linaria`:

```bash
yarn add --dev stylelint@14 @linaria/stylelint-config-standard-linaria
```

## Configuring stylelint

For the standard configuration you can extend from `@linaria/stylelint-config-standard-linaria`.

Here's an example `.stylelintrc` configuration file:

```json
{
  "extends": [
    "@linaria/stylelint-config-standard-linaria"
  ]
}
```

`@linaria/stylelint-config-standard-linaria` extends `stylelint-config-standard` which extends `stylelint-config-recommended` so you do NOT need to add those separately.  It also sets the customSyntax as `@linaria/postcss-linaria` and adds a few rules.

The config is made for stylelint 14: stylelint 16 and later no longer have some of the rules it turns on. With a later stylelint, or to choose the rules yourself, use only the custom syntax. Install `@linaria/postcss-linaria` and `postcss`:

```bash
yarn add --dev stylelint postcss @linaria/postcss-linaria
```

and set it as `customSyntax` next to your rules. Here's an example `.stylelintrc` configuration file:

```json
{
  "customSyntax": "@linaria/postcss-linaria",
  "rules": {
    "color-no-invalid-hex": true
  }
}
```

The custom syntax supports `stylelint --fix`.

Please refer to the [official stylelint documentation](https://stylelint.io/user-guide/configure/) for more info about configuration.

## Usage

### Linting your files

Add the following to your `package.json` scripts:

```json
"lint:css": "stylelint \"src/**/*.js\""
```

Now, you can run `yarn lint:css` to lint the CSS in your JS files with stylelint.

For more information refer to [stylelint documentation](https://stylelint.io/user-guide/cli/).

## Editor Setup

In order to make the
[vscode-stylelint](https://github.com/stylelint/vscode-stylelint)
extension work with this syntax correctly, you must configure it
to validate the files you use linaria in by specifying an array of [language 
identifiers](https://code.visualstudio.com/docs/languages/overview#_changing-the-language-for-the-selected-file).

You can do this by following these
[instructions](https://github.com/stylelint/vscode-stylelint#stylelintvalidate).

For example:

```json
{
  "stylelint.validate": ["typescriptreact"]
}
```

