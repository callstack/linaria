---
'@linaria/postcss-linaria': patch
---

Parse templates with an expression inside a comment. A commented out mixin like `/* ${truncate}; */` failed with a `CssSyntaxError`, so the file was not linted.
