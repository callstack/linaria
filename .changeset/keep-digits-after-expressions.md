---
'@linaria/postcss-linaria': patch
---

Keep expressions that are followed by a digit when stringifying. `stylelint --fix` replaced `${color}80` with a placeholder and dropped the `0` of `${size}0px`.
