`lib/mitex` 把 LaTeX 排成 Typst 公式（行内 `mi`，成行 `mitex`）：

```typst
#import "lib/mitex/lib.typ": mi, mitex
#let rich(s) = for (i, part) in s.split("$").enumerate() { if calc.odd(i) { mi(part) } else { part } }
#rich("能量是 $E = mc^{2}$。")
#mitex("\\int_0^1 x^2 \\, dx = \\frac{1}{3}")
```

它不认的写法会报编译错误，那一个公式自己改写，或者直接写 Typst 的公式。
