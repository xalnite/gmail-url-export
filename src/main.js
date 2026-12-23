const HEADER = ['Message-ID', 'Date', 'From', 'To', 'Subject', 'URL'];

/** Adds a custom menu to the bound spreadsheet when it is opened. */
function onOpen() {
    SpreadsheetApp.getUi()
        .createMenu('URL Export')
        .addItem('Export labeled messages', 'exportLabeledMessageUrls')
        .addToUi();
}

/**
 * Appends one row per URL found in the labeled Gmail messages.
 * Messages already recorded in the sheet (matched by message ID) are skipped.
 */
function exportLabeledMessageUrls() {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);

    if (sheet.getLastRow() === 0) {
        sheet.getRange(1, 1, 1, HEADER.length).setValues([HEADER]);
    }

    const knownIds = getKnownMessageIds_(sheet);
    const rows = [];

    const threads = GmailApp.search(SEARCH_QUERY);
    for (const messages of GmailApp.getMessagesForThreads(threads)) {
        for (const message of messages) {
            const id = message.getId();
            if (knownIds.has(id)) continue;

            const meta = getMetadataFromMessage_(message);
            const metadata = HEADER.slice(0, -1).map((key) => meta?.[key]);
            for (const url of extractUrlsFromMessage(message)) {
                rows.push([...metadata, url]);
            }
        }
    }

    if (rows.length === 0) {
        Logger.log('No new URLs found.');
        return;
    }
    sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, HEADER.length).setValues(rows);
    Logger.log('Appended %s rows.', rows.length);
}

/**
 * Returns the set of message IDs already recorded in the first column.
 *
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet
 * @return {Set<string>}
 */
function getKnownMessageIds_(sheet) {
    const lastRow = sheet.getLastRow();
    if (lastRow < 2) return new Set();
    const values = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    return new Set(values.map(([id]) => id));
}

/**
 * @param {GoogleAppsScript.Gmail.GmailMessage} message
 * @return {{date: Date, from: string, to: string, subject: string}}
 */
function getMetadataFromMessage_(message) {
    return {
        'Message-ID': message.getId(),
        'Date': message.getDate(),
        'From': message.getFrom(),
        'To': message.getTo(),
        'Cc': message.getCc(),
        'Subject': message.getSubject(),
    };
}
