# gmail-url-export

A Google Apps Script that extracts URLs from Gmail messages with a given label and appends them to a Google Sheet along with message metadata.

## Overview

The script is bound to a Google Sheet. When run from the custom menu, it:

1. Searches Gmail for messages that have the configured label.
2. Extracts the URLs from each message body, handling both `text/plain` and `text/html` content.
3. Appends one row per URL to the sheet, along with the message ID, date, sender, recipients, and subject.

Messages that are already recorded in the sheet (matched by message ID) are skipped, so the export can be run repeatedly without creating duplicate rows.

### Output columns

| Column | Content |
|---|---|
| Message-ID | Gmail message ID, used to skip messages that were already exported |
| Date | Date the message was sent |
| From | Sender |
| To | Recipients |
| Subject | Subject line |
| URL | One extracted URL |

A message that contains several URLs produces several rows. A message with no URLs produces no rows.

### How URLs are extracted

- From the HTML body, the `href` value of every `<a>` tag is collected, because the visible link text often differs from the actual URL.
- From the plain-text body, bare `http(s)://` URLs are collected. Trailing punctuation that belongs to the surrounding sentence is removed.
- Results are merged and de-duplicated per message, in order of first appearance. Only `http` and `https` URLs are kept (`mailto:`, `tel:`, and anchors are ignored).

## Requirements

- A Google account with Gmail and Google Sheets
- The [Apps Script API](https://script.google.com/home/usersettings) enabled for your account
- [Docker](https://www.docker.com/) and [Visual Studio Code](https://code.visualstudio.com/) with the Dev Containers extension (recommended), or Node.js 20+ with [clasp](https://github.com/google/clasp) installed locally

## Setup

1. **Clone the repository and open it in the dev container.**

   ```bash
   git clone https://github.com/xalnite/gmail-url-export.git
   cd gmail-url-export
   code .
   ```

   Run **Dev Containers: Reopen in Container** from the command palette. The container installs `clasp` and the Apps Script type definitions.

2. **Log in to clasp** inside the container.

   ```bash
   clasp login --no-localhost
   ```

   Open the printed URL in your browser, grant the requested permissions, then paste the URL you are redirected to (it starts with `http://localhost:8888/`; the page itself will show an error, which is expected) back into the terminal.

3. **Create a Google Sheet** and open **Extensions → Apps Script**. In **Project Settings**, copy the **Script ID**.

4. **Point the repository at your script.** The `.clasp.json` in this repository refers to the author's script, so replace its `scriptId` with yours:

   ```json
   {
     "scriptId": "<your script ID>",
     "rootDir": "./src"
   }
   ```

5. **Configure the target label and sheet name** in [`src/config.js`](src/config.js).

   ```javascript
   const TARGET_LABEL = 'your-label'; // Gmail label to export
   const SHEET_NAME = 'urls';         // Sheet that receives the rows
   ```

6. **Push the code.**

   ```bash
   clasp push
   ```

   `clasp push` overwrites the script project with the contents of `src/`. Confirm the prompt if `appsscript.json` has changed.

## Usage

1. Reload the spreadsheet. A **URL Export** menu appears (**URL抽出** if your Google account language is Japanese).
2. Choose **Export labeled messages**.
3. On the first run, Google asks you to authorize the script. See [Permissions](#permissions) for what is requested.

The sheet named by `SHEET_NAME` is created if it does not exist, and the header row is written when the sheet is empty. New rows are appended below the existing data.

To run the export on a schedule, add a time-driven trigger for `exportLabeledMessageUrls` from the **Triggers** page of the Apps Script editor.

### Checking extraction results

`debugExtractUrls` in [`src/debug.js`](src/debug.js) logs the URLs found in the first message with the target label. Run it from the Apps Script editor and read the output in the execution log.

## Permissions

The OAuth scopes are declared explicitly in [`src/appsscript.json`](src/appsscript.json), so that only the minimum is requested:

| Scope | Purpose |
|---|---|
| `https://www.googleapis.com/auth/gmail.readonly` | Read messages. The script never modifies or sends mail. |
| `https://www.googleapis.com/auth/spreadsheets.currentonly` | Access only the spreadsheet the script is bound to. |
| `https://www.googleapis.com/auth/script.container.ui` | Show the custom menu. |

The script time zone is set to `Asia/Tokyo` in `appsscript.json`. Change it if you want dates and triggers to follow a different time zone.

## Project structure

```
src/
├── appsscript.json   # Manifest: time zone, runtime, OAuth scopes
├── config.js         # Target label and sheet name
├── main.js           # Custom menu and the export entry point
├── urls.js           # URL extraction from messages
├── i18n.js           # Menu labels (English, Japanese)
└── debug.js          # Manual check helper
```

Apps Script shares one global scope across all files, so no imports are needed.

## Limitations

- Every run searches all threads with the label, so a label with a very large number of messages may exceed the Apps Script execution time limit (6 minutes). Start with a small label to check the result.
- Messages without URLs are re-examined on each run, because nothing is recorded for them in the sheet.
- Quoted text from earlier messages in a reply is included in the extraction.
- Tracking redirect URLs and unsubscribe links are not filtered out.

## Development

- Edit the files under `src/` and run `clasp push` to deploy. If you edited the script in the browser, run `clasp pull` first.
- Changes are made on a topic branch and merged through a pull request.
- Commit messages and pull request titles follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `chore:`, ...).

## License

Released under the [MIT License](LICENSE).
