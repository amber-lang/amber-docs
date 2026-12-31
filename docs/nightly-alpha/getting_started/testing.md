# Testing
Test blocks are dedicated scopes for writing tests. They are executed only when running the `amber test` command and are ignored during normal compilation. Test blocks can be optionally named using a string literal. This improves readability and allows for targetted execution.

## Syntax
```ab
import { assert } from "std/test"

// Unique named test block
test "can multiply numbers" {
    let result = 10 * 2
    assert(result == 20)
}

// Unnamed test block (only one allowed per file)
test {
    let name = "Amber"
    assert(name + " Lang" == "Amber Lang")
}
```

## Working Directory

Each test runs in its own empty temporary directory, which is removed when the test ends. A test can create files without cleaning up, and tests that run at the same time do not see each other's files.

```ab
import { assert_eq } from "std/test"
import { file_read, file_write } from "std/fs"

test "can write a file" {
    trust file_write("note.txt", "hello")
    assert_eq(trust file_read("note.txt"), "hello")
}
```

Relative paths in `import` are not affected. If your tests read files of your project by a relative path, run them in the current directory instead:

```bash
amber test --no-temp-dir
```

## CLI Test Filtering

The `amber test` command is designed to verify the correctness of your code by executing test blocks. By default, it recursively finds and runs all tests in the current directory. You can narrow down which tests to run by providing filter arguments.

## Filtering Tests

You can run a specific subset of tests by providing a filter argument. This argument performs a substring match against both the **filename** and the **test name**.

```bash
# Run all tests located in the current directory containing "variable" in their name or filename
amber test . "variable"
```

## Targeting Specific Files

Instead of running tests from the current directory, you can specify a particular file or directory to scan.

```bash
# Run all tests inside main.ab
amber test main.ab

# Run all tests in main.ab that contain "zip" in their name
amber test main.ab "zip"
```
