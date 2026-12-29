## `json_get`

```ab
pub fun json_get(json: Text, path: Text): Text? 
```

Returns the value at the given `jq` path. Texts are returned without quotes, objects and arrays as JSON.

Fails if the value is missing or `null`, if the JSON is not valid, or if `jq` is not installed.

### Usage
```ab
import { json_get } from "std/json"

main {
    const user = "\{\"name\": \"Ada\", \"langs\": [\"en\", \"fr\"]}"
    echo(json_get(user, ".name")?) // Ada
    echo(json_get(user, ".langs[1]")?) // fr
    echo(json_get(user, ".langs")?) // ["en","fr"]
}
```

## `json_get_array`

```ab
pub fun json_get_array(json: Text, path: Text = "."): [Text]? 
```

Returns the elements of the array, or the values of the object, at the given `jq` path.

Fails if there is no array or object, if the JSON is not valid, or if `jq` is not installed.

### Usage
```ab
import { json_get_array } from "std/json"

main {
    for name in json_get_array("[\"Ada\", \"Alan\"]")? {
        echo(name)
    }
}
```

## `json_is_valid`

```ab
pub fun json_is_valid(json: Text): Bool 
```

Checks if the text is a single, valid JSON value. Also returns `false` if `jq` is not installed.

### Usage
```ab
import { json_is_valid } from "std/json"

json_is_valid("[1, 2]") // true
json_is_valid("[1, 2") // false
```

## `json_keys`

```ab
pub fun json_keys(json: Text, path: Text = "."): [Text]? 
```

Returns the keys of the object at the given `jq` path, in their original order.

Fails if there is no object, if the JSON is not valid, or if `jq` is not installed.

### Usage
```ab
import { json_keys } from "std/json"

main {
    const keys = json_keys("\{\"name\": \"Ada\", \"age\": 36}")? // ["name", "age"]
}
```

## `json_remove`

```ab
pub fun json_remove(json: Text, path: Text): Text? 
```

Removes the value at the given `jq` path and returns the new JSON.

Fails if the JSON or the path is not valid, or if `jq` is not installed.

### Usage
```ab
import { json_remove } from "std/json"

main {
    echo(json_remove("\{\"a\": 1, \"b\": 2}", ".a")?) // {"b":2}
}
```

## `json_set`

```ab
pub fun json_set(json: Text, path: Text, value: Text): Text? 
```

Sets a text at the given `jq` path and returns the new JSON.

Fails if the JSON or the path is not valid, or if `jq` is not installed.

### Usage
```ab
import { json_set } from "std/json"

main {
    echo(json_set("\{}", ".name", "Ada")?) // {"name":"Ada"}
}
```

## `json_set_raw`

```ab
pub fun json_set_raw(json: Text, path: Text, value: Text): Text? 
```

Sets a JSON value, such as a number, an array or an object, at the given `jq` path and returns the new JSON.

Fails if the JSON, the value or the path is not valid, or if `jq` is not installed.

### Usage
```ab
import { json_set_raw } from "std/json"

main {
    echo(json_set_raw("\{}", ".age", "36")?) // {"age":36}
}
```

