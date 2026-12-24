---
'@linaria/postcss-linaria': patch
---

Fix templates in files with CRLF line endings. `stylelint --fix` rewrote their line endings, warnings pointed at wrong positions, and an expression before `{` at the end of a line was not read as a selector.
