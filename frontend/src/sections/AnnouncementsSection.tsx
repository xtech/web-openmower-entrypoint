import { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Typography from '@mui/material/Typography'
import { fetchAnnouncements, type Announcement } from '../api'
import { AnnouncementCard } from '../components/AnnouncementCard'
import { SectionLabel } from '../components/SectionLabel'

export function AnnouncementsSection() {
  const [items, setItems] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const load = async () => {
    setLoading(true)
    setError(false)
    try {
      setItems(await fetchAnnouncements())
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  return (
    <Box>
      <SectionLabel>News from OpenMower.de</SectionLabel>
      {loading ? (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 2 }}>
          <CircularProgress size={20} />
          <Typography variant="body2" color="text.secondary">Loading news…</Typography>
        </Box>
      ) : error ? (
        <Alert
          severity="warning"
          sx={{ mt: 2 }}
          action={<Button size="small" onClick={load}>Retry</Button>}
        >
          Could not load news from openmower.de.
        </Alert>
      ) : (
        <Stack spacing={2} sx={{ mt: 1 }}>
          {items.map((item) => (
            <AnnouncementCard key={item.url} announcement={item} />
          ))}
        </Stack>
      )}
    </Box>
  )
}
