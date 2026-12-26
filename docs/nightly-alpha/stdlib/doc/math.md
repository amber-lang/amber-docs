## `math_abs`

```ab
pub fun math_abs(number) 
```

Returns the absolute value of a number

### Usage
```ab
import { math_abs } from "std/math"

let absolute = math_abs(-42)
echo(absolute) // 42
```

## `math_ceil`

```ab
pub fun math_ceil(number: Num): Int 
```

Returns the smallest integer greater than or equal to a number

### Usage
```ab
import { math_ceil } from "std/math"

let ceiled = math_ceil(3.1)
echo(ceiled) // 4
```

## `math_floor`

```ab
pub fun math_floor(number: Num): Int 
```

Returns the largest integer less than or equal to a number

### Usage
```ab
import { math_floor } from "std/math"

let floored = math_floor(3.9)
echo(floored) // 3
```

## `math_max`

```ab
pub fun math_max(first, second) 
```

Returns the larger of two numbers

### Usage
```ab
import { math_max } from "std/math"

let larger = math_max(3, 7)
echo(larger) // 7
```

## `math_min`

```ab
pub fun math_min(first, second) 
```

Returns the smaller of two numbers

### Usage
```ab
import { math_min } from "std/math"

let smaller = math_min(3, 7)
echo(smaller) // 3
```

## `math_pow`

```ab
pub fun math_pow(base: Num, exponent: Num): Num? 
```

Returns `base` raised to the power of `exponent`

The result has up to 15 significant digits, or all digits if it is an integer below 2^53.
The function fails if the result is not a finite number, such as `0` to the power of `-1`.

### Usage
```ab
import { math_pow } from "std/math"

main {
    const power = math_pow(2, 10)?
    echo(power) // 1024
}
```

## `math_round`

```ab
pub fun math_round(number: Num): Int 
```

Returns a number, rounded to the nearest integer

### Usage
```ab
import { math_round } from "std/math"

let rounded = math_round(3.7)
echo(rounded) // 4
```

## `math_sign`

```ab
pub fun math_sign(number: Num): Int 
```

Returns the sign of a number: `1` if it is positive, `-1` if it is negative, and `0` if it is zero

### Usage
```ab
import { math_sign } from "std/math"

let sign = math_sign(-42)
echo(sign) // -1
```

## `math_sqrt`

```ab
pub fun math_sqrt(number: Num): Num? 
```

Returns the square root of a number

The result has up to 15 significant digits. The function fails if the number is negative.

### Usage
```ab
import { math_sqrt } from "std/math"

main {
    const root = math_sqrt(2.25)?
    echo(root) // 1.5
}
```

## `math_sum`

```ab
pub fun math_sum(list) 
```

Sums an array's contents

### Usage
```ab
import { math_sum } from "std/math"

let total = math_sum([1, 2, 3, 4, 5])
echo(total) // 15
```

