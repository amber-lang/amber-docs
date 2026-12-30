## `fetch`

```ab
pub fun fetch(url: Text, method: Text = "GET", data: Text = "", headers: [Text] = [""]): Text? 
```

Makes a HTTP request using available command-line tools or bash's network sockets as failover.

For POST requests with a custom data type, you should include `content-type` header in `headers[]`.

### Usage
```ab
import { fetch } from "std/http"

let response = trust fetch("https://example.com")

// POST request example
let post_request = trust fetch("https://example.com", "POST", "hello world!", [
    "content-type: text/plain"
])
```

## `file_download`

```ab
pub fun file_download(url: Text, path: Text): Null? 
```

Downloads a file from a given URL and saves it to a specified path using available command-line tools.

It checks for the availability of common command-line tools (`curl`, `wget`, and `aria2c`, in order) and uses the first available tool to perform the download.
The function fails if none of the tools are available, or if the file cannot be downloaded.

### Usage
```ab
import { file_download } from "std/http"

main {
    file_download("https://example.com/file.zip", "/tmp/file.zip")?
}
```

## `file_upload`

```ab
pub fun file_upload(url: Text, path: Text, method: Text = "PUT", headers: [Text] = [Text]): Text? 
```

Uploads the content of a file to a given URL and returns the response of the server.

It uses `curl`, or `wget` if `curl` is not available.
The function fails if the file does not exist, if none of the tools are available,
or if the server responds with an error.

By default the content is sent as the body of a `PUT` request. Pass another `method` or `headers[]` to change the request.
To send the file like an HTML form does, use `file_upload_form`.

If the server answers with a `303` redirect, `curl` opens the new address with `GET` only for the default `PUT` request.
With another `method`, or a URL that ends with a slash or has no path, it repeats the method without the file.

### Usage
```ab
import { file_upload } from "std/http"

main {
    file_upload("https://example.com/backup.zip", "/tmp/backup.zip")?

    // POST request with a header
    const response = file_upload("https://example.com/api", "data.json", "POST", [
        "content-type: application/json"
    ])?
    echo(response)
}
```

## `file_upload_form`

```ab
pub fun file_upload_form(url: Text, path: Text, field: Text = "file", headers: [Text] = [Text]): Text? 
```

Uploads a file as a field of a `multipart/form-data` POST request, like an HTML form does, and returns the response of the server.

The function uses `curl`. It fails if the file does not exist, if `curl` is not available, if `field` contains `=`,
or if the server responds with an error.
Pass the final address: after a `301`, `302` or `303` redirect `curl` opens the new address with `GET` and without the file.

### Usage
```ab
import { file_upload_form } from "std/http"

main {
    const response = file_upload_form("https://example.com/upload", "photo.png", "image")?
    echo(response)
}
```

