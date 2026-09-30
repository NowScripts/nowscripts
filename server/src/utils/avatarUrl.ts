// Keep inline image data out of session, profile, and list JSON responses.
// Protocol-relative URLs use the browser's scheme, including HTTPS behind a proxy.
export function avatarUrl(host: string | undefined, user: { _id: unknown; updatedAt?: Date }) {
  const version = user.updatedAt ? new Date(user.updatedAt).getTime() : 0;
  return `//${host}/user/${String(user._id)}/avatar?v=${version}`;
}
