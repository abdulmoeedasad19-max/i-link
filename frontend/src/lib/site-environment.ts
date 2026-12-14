// Set at build time for an explicitly identified staging deployment.
// This is an indexing directive, not access control.
export const isStaging = process.env.ILINK_SITE_ENV === "staging";
