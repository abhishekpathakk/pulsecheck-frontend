export type ParsedUrl = { ok: true; url: string } | { ok: false; error: string }

/**
 * Early feedback for the form only. The backend must repeat these checks on the
 * resolved IP address, because a public name can point to a private address.
 */
export function parseUrl(input: string): ParsedUrl {
  const text = input.trim()
  if (!text) return { ok: false, error: 'Enter a website address, such as example.com.' }

  const withScheme = /^[a-z][a-z\d+.-]*:\/\//i.test(text) ? text : `https://${text}`
  let url: URL
  try {
    url = new URL(withScheme)
  } catch {
    return { ok: false, error: 'That address isn’t valid. Try something like example.com.' }
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:')
    return { ok: false, error: 'Only http and https addresses can be checked.' }
  if (url.username || url.password)
    return { ok: false, error: 'Remove the username and password from the address.' }
  if (url.port && url.port !== '80' && url.port !== '443')
    return { ok: false, error: 'Only ports 80 and 443 can be checked.' }
  if (isPrivateHost(url.hostname))
    return { ok: false, error: 'Private and local addresses can’t be checked. Use a public website.' }
  if (!url.hostname.includes('.'))
    return { ok: false, error: 'Add the full domain, such as example.com.' }

  return { ok: true, url: url.href }
}

function isPrivateHost(hostname: string): boolean {
  const host = hostname.replace(/\.$/, '')
  if (host.startsWith('[')) return true // IPv6 literals: not supported in v1
  if (host === 'localhost' || /\.(localhost|local|internal)$/.test(host)) return true
  // URL already normalises forms such as 2130706433 and 0x7f.1 to dotted IPv4.
  const parts = host.split('.').map(Number)
  if (parts.length !== 4 || parts.some(Number.isNaN)) return false
  const [a = 0, b = 0] = parts
  return (
    a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168)
  )
}

export function displayUrl(url: string): string {
  const { host, pathname, search } = new URL(url)
  return host + (pathname === '/' ? '' : pathname) + search
}
