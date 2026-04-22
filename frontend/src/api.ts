export interface Service {
  id: string
  name: string
  url: string
  icon: string
  description: string
  source: 'label' | 'autodetect'
}

export interface Announcement {
  title: string
  summary: string
  url: string
  published: string | null
  image: string | null
}

export interface Link {
  name: string
  url: string
  icon: string
}

export interface Config {
  site: { title: string }
  links: Link[]
}

export async function fetchServices(): Promise<Service[]> {
  const res = await fetch('/api/services')
  if (!res.ok) throw new Error('Failed to fetch services')
  return res.json()
}

export async function fetchAnnouncements(): Promise<Announcement[]> {
  const res = await fetch('/api/announcements')
  if (!res.ok) throw new Error('Failed to fetch announcements')
  return res.json()
}

export async function fetchConfig(): Promise<Config> {
  const res = await fetch('/api/config')
  if (!res.ok) throw new Error('Failed to fetch config')
  return res.json()
}
