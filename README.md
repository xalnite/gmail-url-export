# gmail-url-export

A Google Apps Script that extracts URLs from Gmail messages with a given label and appends them to a Google Sheet along with message metadata.

> **Status:** Under development.

## Overview

The script is bound to a Google Sheet. When run, it:

1. Searches Gmail for messages that have a specified label.
2. Extracts the URLs from each message body, handling both `text/plain` and `text/html` content.
3. Appends one row per message (or per URL) to the Google Sheet along with message metadata and extracted URLs.

## Design notes

- **Minimal OAuth scopes.** Only read access to Gmail and access to the bound spreadsheet are requested. The script never modifies or sends mail.
- **Developed with [clasp](https://github.com/google/clasp)** and a dev container, so the code can be edited locally and version-controlled on GitHub.

## License

Released under the [MIT License](LICENSE).
