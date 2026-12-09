---
'@linaria/server': patch
---

`collect` keeps every at-rule that encloses a rule in a nested at-rule, in `critical` and in `other`, instead of moving the nested at-rule out of the at-rules around it.
