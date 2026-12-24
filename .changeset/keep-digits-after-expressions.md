---
'@linaria/postcss-linaria': patch
---

Keep expressions that are followed by a digit when stringifying. `stylelint --fix` could replace `${color}80` with a placeholder or with another expression, or drop the `0` of `${size}0px`.
