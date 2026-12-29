const BASE = "https://library-service-production-623b2996.up.railway.app/api";

export const getUser = () => JSON.parse(localStorage.getItem('user') || 'null')

export async function api(path, { method = 'GET', body } = {}) {
  const user = getUser()
  const headers = { 'Content-Type': 'application/json' }
  // The login and public calls must work even if an old token has expired
  if (user && !path.startsWith('/auth')) headers.Authorization = `Bearer ${user.token}`

  const res = await fetch(BASE + path, { method, headers, body: body && JSON.stringify(body) })
  const text = await res.text()
  const data = text ? JSON.parse(text) : null

  if (!res.ok) {
    if (res.status === 401 && user && !path.startsWith('/auth')) {
      localStorage.removeItem('user')
      window.location.assign('/login')
    }
    throw new Error(data?.message || `Request failed (${res.status})`)
  }
  return data
}
