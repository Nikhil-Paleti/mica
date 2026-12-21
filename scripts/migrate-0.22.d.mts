/** Older mica token name → Material 3 name, longer names first. */
export declare const renames: [string, string][];
/** One file's text with the older names replaced, and how many were. */
export declare function migrate(text: string): { text: string; count: number };
