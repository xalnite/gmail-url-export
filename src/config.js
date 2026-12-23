/**
 * Name of the Gmail label whose messages are exported.
 * Change this value to target a different label.
 */
const TARGET_LABEL = 'xurls';

/**
 * Gmail search query built from the label.
 * The label is quoted so that names containing spaces also work.
 */
const SEARCH_QUERY = `label:"${TARGET_LABEL}"`;

/** Name of the sheet that receives the exported rows. */
const SHEET_NAME = 'urls';
