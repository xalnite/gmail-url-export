/**
 * Extracts unique http(s) URLs from a Gmail message.
 *
 * Collects `href` values from the text/html body (the visible link text often
 * differs from the actual URL) and bare URLs from the text/plain body,
 * then merges them in order of first appearance.
 *
 * @param {GoogleAppsScript.Gmail.GmailMessage} message
 * @return {string[]} Unique URLs in order of first appearance.
 */
function extractUrlsFromMessage(message) {
    const candidates = [];

    // 1. HTML body: collect the href attribute of every <a> tag.
    const html = message.getBody();
    if (html) {
        const href = /<a\b[^>]*?\shref\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
        let m;
        while ((m = href.exec(html)) !== null) {
            candidates.push(decodeHtmlEntities_(m[1] !== undefined ? m[1] : m[2]));
        }
    }

    // 2. Plain-text body: collect bare URLs.
    //    For HTML-only messages, getPlainBody() returns the text with tags removed.
    const plain = message.getPlainBody();
    if (plain) {
        candidates.push(...extractUrlsFromText_(plain));
    }

    // 3. Keep only http(s) URLs and remove duplicates, preserving order.
    const seen = new Set();
    const result = [];
    for (const candidate of candidates) {
        const url = candidate.trim();
        if (!/^https?:\/\//i.test(url)) continue; // Skip mailto:, tel:, #anchor, etc.
        if (seen.has(url)) continue;
        seen.add(url);
        result.push(url);
    }
    return result;
}

/**
 * Extracts http(s) URLs from plain text.
 * Only characters that are valid in a URL are matched, so adjacent
 * non-ASCII text (for example Japanese) is not included.
 *
 * @param {string} text
 * @return {string[]}
 */
function extractUrlsFromText_(text) {
    const re = /https?:\/\/[a-z0-9\-._~:\/?#\[\]@!$&'()*+,;=%]+/gi;
    const matches = text.match(re) || [];
    return matches.map(trimTrailingPunctuation_);
}

/**
 * Removes trailing punctuation that is most likely part of the surrounding
 * sentence rather than the URL. A closing parenthesis is kept when it
 * balances an opening one, e.g. https://example.com/Foo_(bar).
 *
 * @param {string} url
 * @return {string}
 */
function trimTrailingPunctuation_(url) {
    while (/[)\]}.,;:!?']$/.test(url)) {
        if (url.endsWith(')') && countChar_(url, '(') >= countChar_(url, ')')) break;
        url = url.slice(0, -1);
    }
    return url;
}

/**
 * Counts occurrences of a single character in a string.
 *
 * @param {string} s
 * @param {string} ch
 * @return {number}
 */
function countChar_(s, ch) {
    return s.split(ch).length - 1;
}

/**
 * Decodes the common HTML entities found in attribute values.
 * `&amp;` is decoded last so that a sequence such as `&amp;lt;` becomes
 * `&lt;` instead of being decoded twice.
 *
 * @param {string} s
 * @return {string}
 */
function decodeHtmlEntities_(s) {
    return s
        .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
        .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;|&apos;/g, "'")
        .replace(/&amp;/g, '&');
}
