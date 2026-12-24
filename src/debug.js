/**
 * Manual check: logs the URLs found in the first message with the target label.
 * Run it from the Apps Script editor and read the output in the execution log.
 */
function debugExtractUrls() {
    const thread = GmailApp.search(SEARCH_QUERY, 0, 1)[0];
    if (!thread) {
        Logger.log('No threads found for query: %s', SEARCH_QUERY);
        return;
    }
    const message = thread.getMessages()[0];
    Logger.log(extractUrlsFromMessage(message));
}
