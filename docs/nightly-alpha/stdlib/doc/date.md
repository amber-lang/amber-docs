## `date_add`

```ab
pub fun date_add(date: Int, amount: Int, unit: Text): Int? 
```

Adds a value to a date passed in the unix epoch format in seconds.
Example : `date_add(date, 3, "days")`

Available units:
- years (always 365 days)
- months (always 30 days)
- days
- hours
- minutes
- seconds

Months and years have a fixed length, so the day of the month can change.
In UTC, one month after January 31st is March 2nd, or March 1st in a leap year.

### Usage
```ab
import { date_add } from "std/date"

main {
    const date = 1678890600
    echo(date_add(date, 5, "hours")?) // Outputs: 1678908600
}
```

## `date_format_posix`

```ab
pub fun date_format_posix(date: Int, format: Text = "%F %T", utc: Bool = false): Text? 
```

Transform date from unix epoch to a human-readable format described by a posix format string.
If no format is specified, "%F %T" is used.
For more info about format type "man date" in your shell or see <https://www.gnu.org/software/coreutils/date>.

Format includes the following patterns:
- `%%` - a literal %
- `%a` - locale's abbreviated weekday name (e.g., Sun)
- `%A` - locale's full weekday name (e.g., Sunday)
- `%b` - locale's abbreviated month name (e.g., Jan)
- `%B` - locale's full month name (e.g., January)
- `%d` - day of month (e.g., 01)
- `%D` - date; same as %m/%d/%y
- `%F` - full date; like %+4Y-%m-%d
- `%H` - hour (00..23)
- `%I` - hour (01..12)
- `%m` - month (01..12)
- `%M` - minute (00..59)
- `%N` - nanoseconds (000000000..999999999)
- `%p` - locale's equivalent of either AM or PM; blank if unknown
- `%T` - time; same as %H:%M:%S
- `%Y` - year

### Usage
```ab
import { date_format_posix } from "std/date"

main {
    const date = 1678890600
    echo(date_format_posix(date, "%F %T", true)?) // Outputs: 2023-03-15 14:30:00
}
```

## `date_from_posix`

```ab
pub fun date_from_posix(date: Text, format: Text = "%F %T", utc: Bool = false): Int? 
```

Transforms date from a format described by a posix format string to a unix epoch format (seconds since the Epoch (1970-01-01 00:00 UTC)).
If no format is specified, "%F %T" format is used.
For more info about format type "man date" on your shell or go to <https://www.gnu.org/software/coreutils/date>.

### Usage
```ab
import { date_from_posix } from "std/date"

main {
    const date = "2023-03-15 14:30:00"
    echo(date_from_posix(date, "%F %T", true)?) // Outputs: 1678890600
}
```

## `date_now`

```ab
pub fun date_now(): Int 
```

Returns the current timestamp (seconds since the Epoch (1970-01-01 00:00 UTC)).

### Usage
```ab
import { date_now } from "std/date"

let date = date_now() // Example value: 1678887000
```

## `date_sub`

```ab
pub fun date_sub(date: Int, amount: Int, unit: Text): Int? 
```

Subtracts a value from a date passed in the unix epoch format in seconds.
Example : `date_sub(date, 5, "hours")`

Available units:
- years (always 365 days)
- months (always 30 days)
- days
- hours
- minutes
- seconds

Months and years have a fixed length, so the day of the month can change.
In UTC, one month before March 31st is March 1st.

### Usage
```ab
import { date_sub } from "std/date"

main {
    const date = 1678890600
    echo(date_sub(date, 5, "hours")?) // Outputs: 1678872600
}
```

