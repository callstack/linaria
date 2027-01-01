---
'@linaria/babel-plugin-interop': patch
---

Support Linaria components in templates with two or more chained calls, such as `styled.div.withConfig({}).attrs({})` and `styled(Cmp).attrs({}).attrs({})`. The component was interpolated as an object, so the nested rule was missing from the generated CSS.
