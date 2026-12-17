---
'@linaria/postcss-linaria': patch
---

Keep the base indentation of template literals when stringifying (e.g. on `stylelint --fix`): tabs are no longer replaced with spaces, a tab right after the opening backtick is no longer dropped, and a line indented differently from its neighbours, such as the line of the closing backtick, keeps its own indentation.
