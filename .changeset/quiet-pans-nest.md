---
'@linaria/postcss-linaria': patch
---

Don't extract templates nested inside another template's expression, which duplicated their source when stringifying (e.g. with `stylelint --fix`).
