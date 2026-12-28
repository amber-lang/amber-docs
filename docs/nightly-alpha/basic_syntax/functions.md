{#fun #function}

Functions can help you organize the structure of your code into reusable components. Here is how you can declare such function:

```ab
fun myFunction(arg1, arg2) {
    let result = arg1 + arg2
    return result
}

echo(myFunction(2, 3))
// Outputs: 5
echo(myFunction("Hello", " World"))
// Outputs: Hello World
```

Function declared in the example above has name `myFunction` and can take two arguments `arg1`, `arg2` of any type.

If you want to declare a function that takes arguments of certain type - you are encouraged to do this. However, for consistency you are required to specify the return type as well

```ab
fun myFunction(arg1: Int, arg2: Int): Int {
    let result = arg1 + arg2
    return result
}
```

An interesting fact about functions is that they are not parsed unless they are used. This behavior exists because Amber allows you to omit specifying any type at all. When you use such function - then it generates different variants of this function with types that were used (without any duplications).

On the condition that you specify an argument's type, you can also specify its default value — it will be used if none other is provided when the function is called:

```ab
fun addition(a: Int, b: Int = 100): Int {
    return a + b
}

echo(addition(10)) // Outputs: 110
echo(addition(10, 20)) // Outputs: 30
```
Notice that arguments with default values must come after the regular arguments.

## Modifiers

You can apply [Command Modifiers](/basic_syntax/commands) to function calls as well. This way you can suppress any output with `silent` modifier or run _failable_ functions as if they could never fail (although this is unrecommended) with `trust` keyword

For more information on failable functions, status codes, and error handling blocks, see [Error Handling](/advanced_syntax/error_handling).

## Variable References `ref` {#ref}

You have the ability to accept variables passed by reference. To  do this you can use the `ref` keyword.

```ab
fun push(ref array, value) {
    array += [value]
}

let groceries = ["apples", "bananas"]
push(groceries, "oranges")
echo(groceries)
// Outputs: apples bananas oranges
```

The behavior of this keyword is pretty similar to `&` in other C-like programming languages.

## Calling Functions from Shell Scripts {#export}

Amber changes the names of functions in the compiled script, so other shell scripts cannot rely on them. To keep the name of a function, put `export` before `fun`:

```ab
// tools.ab
export fun greet(name: Text, greeting: Text = "Hello"): Null {
    echo("{greeting} {name}!")
}

export fun double(number: Int): Int {
    return number * 2
}
```

After `amber build tools.ab tools.sh`, a script for the same shell can load the file and call the functions:

```sh
source ./tools.sh
greet "Ada"          # Hello Ada!
greet "Ada" "Hi"     # Hi Ada!
result=$(double 21)  # 42
```

> DETAILS: Rules for exported functions:
- Arguments have to be of type `Text`, `Int`, `Num` or `Bool` and cannot be references. A `Bool` is passed as `1` or `0`.
- The returned value is printed. An array is printed with one element per line.
- When the function fails, its exit code is passed to the shell. A missing argument, or one that is not of the expected type, gives the exit code `2`.
- The name cannot be a reserved word or a builtin of the shell, such as `case` or `printf`, or a command that Amber uses, such as `awk` or `sort`. The compiler does not know every command, so avoid the names of other ones too: the function would replace them.
- Only functions of the compiled file are exported, not the ones of the files that it imports.

## Reserved Prefix

The Amber compiler reserves all identifiers starting with double underscore `__` in addition to keywords like `let`, `if`, etc.
