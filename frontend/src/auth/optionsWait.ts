/**
 * How long the page keeps asking for the sign-in options before it gives up.
 * A sleeping free-tier backend can take about a minute to start, so the page
 * waits that long and then offers a retry button. Tests shorten these values.
 */
export const optionsWait = { windowMs: 60_000, pauseMs: 3_000 };
