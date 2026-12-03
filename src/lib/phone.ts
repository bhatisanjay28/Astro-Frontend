/** HTML pattern counts digits independently of international formatting. */
export const phonePattern = String.raw`\+?(?:[\s\(\)\-]*[0-9]){7,15}[\s\(\)\-]*`;
