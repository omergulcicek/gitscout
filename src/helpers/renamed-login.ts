/** Did an address ask for a username its account has since given up? Casing alone is no rename. */
export const isFormerLogin = (asked: string, current: string) =>
  asked.toLowerCase() !== current.toLowerCase()
