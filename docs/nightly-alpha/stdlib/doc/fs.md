## `dir_create`

```ab
pub fun dir_create(path: Text): Null? 
```

Creates a directory with all parent directories as required.

### Usage
```ab
import { dir_create } from "std/fs"

main {
    dir_create("/tmp/my/nested/directory")?
}
```

## `dir_exists`

```ab
pub fun dir_exists(path: Text): Bool 
```

Checks if a directory exists.

### Usage
```ab
import { dir_exists } from "std/fs"

if dir_exists("/tmp/mydir") {
    echo("Directory exists")
}
```

## `file_append`

```ab
pub fun file_append(path: Text, content: Text): Text? 
```

Appends content to a file.

Doesn't check if the file exists.

### Usage
```ab
import { file_append } from "std/fs"

main {
    file_append("log.txt", "New log entry")?
}
```

## `file_chmod`

```ab
pub fun file_chmod(path: Text, mode: Text): Null? 
```

Changes the permission bits of a file.

If the file doesn't exist, it fails and prints a message.

### Usage
```ab
import { file_chmod } from "std/fs"

main {
    file_chmod("script.sh", "755")?
}
```

## `file_chown`

```ab
pub fun file_chown(path: Text, user: Text): Null? 
```

Changes the owner of a file.

If the file doesn't exist, it fails and prints a message.

### Usage
```ab
import { file_chown } from "std/fs"

main {
    file_chown("/var/www/html", "www-data")?
}
```

## `file_compress`

```ab
pub fun file_compress(files: [Text], target: Text): Null? 
```

Compress file(s) or directories into an archive
Supports: bz2, gz, xz, bz2, deb, rar, rpm, tar(gz/xz/bz), zip(war/jar), 7z
Note: Not all supported methods support multiple files/directories
### Usage
```ab
import { file_compress } from "std/fs"

main {
    file_compress(["main.ab", "src"], "amber.tar.gz")?
    file_compress(["amber"], "amber.gz")?
}
```

## `file_exists`

```ab
pub fun file_exists(path: Text): Bool 
```

Checks if a file exists.

### Usage
```ab
import { file_exists } from "std/fs"

if file_exists("config.txt") {
    echo("File exists")
}
```

## `file_extract`

```ab
pub fun file_extract(path: Text, target: Text): Null? 
```

Extract the file detecting from the filename the extension
Supports: bz2, gz, xz, bz2, deb, rar, rpm, tar(gz/xz/bz), zip(war/jar), 7z
The content goes to the target folder, and the archive is kept

### Usage
```ab
import { file_extract } from "std/fs"

main {
    file_extract("archive.tar.gz", "/tmp/extracted")?
}
```

## `file_extract_single`

```ab
fun file_extract_single(tool: Text, extension: Text, path: Text, target: Text): Null? 
```

## `file_glob`

```ab
pub fun file_glob(path: Text): [Text] 
```

Finds all files or directories matching a file glob.

### Usage
```ab
import { file_glob } from "std/fs"

let files = file_glob("*.txt")
```

## `file_glob_all`

```ab
pub fun file_glob_all(paths: [Text]): [Text] 
```

Finds all files or directories matching multiple file globs. When
we have union types, this functionality can be merged into the main
`file_glob` function.

### Usage
```ab
import { file_glob_all } from "std/fs"

let files = file_glob_all(["*.txt", "*.md"])
```

Uses newline-only shell splitting so spaces survive glob expansion, keeps
existing paths and symlinks, and restores IFS after expanding each glob.

## `file_read`

```ab
pub fun file_read(path: Text): Text? 
```

Gets file contents from a path.

One newline at the end of the file is removed, because `file_write` adds it. Other newlines are kept.

### Usage
```ab
import { file_read } from "std/fs"

main {
    const content = file_read("data.txt")?
}
```

## `file_write`

```ab
pub fun file_write(path: Text, content: Text): Text? 
```

Writes content to a file.
Doesn't check if the file exist

### Usage
```ab
import { file_write } from "std/fs"

main {
    file_write("output.txt", "Hello, World!")?
}
```

## `is_mac_os_mktemp`

```ab
fun is_mac_os_mktemp(): Bool 
```

Determine whether mktemp is macOS's.
```ab
import { is_mac_os_mktemp } from "std/fs"
```
## `symlink_create`

```ab
pub fun symlink_create(origin: Text, destination: Text): Null? 
```

Creates a symbolic link, if destination exists it will be replaced.

If the file doesn't exist, it fails and prints a message.

### Usage
```ab
import { symlink_create } from "std/fs"

main {
    symlink_create("/usr/bin/python3", "/usr/local/bin/python")?
}
```

## `temp_dir_create`

```ab
pub fun temp_dir_create(template: Text = "tmp.XXXXXXXXXX", auto_delete: Bool = false, force_delete: Bool = false): Text? 
```

Create a temporary directory and return the path.
Auto deletion runs on shell exit and cannot run after SIGKILL.
Keep shared lock files outside force-deleted directories, since recursive
deletion removes every entry, including files created by another process.
Please note this does not respect _CS_DARWIN_USER_TEMP_DIR environment variable.

### Usage
```ab
import { temp_dir_create } from "std/fs"

main {
    const temp = temp_dir_create("myapp.XXXXXX", true, false)?
}
```

## `temp_dirs_cleanup`

```ab
fun temp_dirs_cleanup(): Null 
```

Remove every directory registered by `temp_dir_create` for auto deletion.
Runs from the EXIT trap, so each directory is removed independently.
```ab
import { temp_dirs_cleanup } from "std/fs"
```
## `temp_dirs_cleanup_handler`

```ab
fun temp_dirs_cleanup_handler(): Text 
```

## `temp_dirs_on_exit`

```ab
fun temp_dirs_on_exit(previous: Text): Null 
```

