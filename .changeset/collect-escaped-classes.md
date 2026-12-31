---
'@linaria/server': patch
---

Collect critical CSS for classes that are escaped in selectors. `collect` compared class names from the HTML with selectors as written in CSS, so the rule `.md\:flex` was never critical for `class="md:flex"`. `ignoredClasses` and `blockedClasses` now also accept such class names.
