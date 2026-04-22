import { useEffect, useState, useCallback } from 'react'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid2'
import Typography from '@mui/material/Typography'
import Alert from '@mui/material/Alert'
import CircularProgress from '@mui/material/CircularProgress'
import { fetchServices, type Service } from '../api'
import { ServiceCard } from '../components/ServiceCard'
import { SectionLabel } from '../components/SectionLabel'

export function ServicesSection() {
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [dockerUnavailable, setDockerUnavailable] = useState(false)

  const load = useCallback(async () => {
    try {
      const data = await fetchServices()
      setServices(data)
      setDockerUnavailable(false)
    } catch {
      setDockerUnavailable(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
    const id = setInterval(load, 30000)
    return () => clearInterval(id)
  }, [load])

  return (
    <Box>
      <SectionLabel>Interfaces</SectionLabel>
      {loading ? (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 2 }}>
          <CircularProgress size={20} />
          <Typography variant="body2" color="text.secondary">Detecting interfaces…</Typography>
        </Box>
      ) : dockerUnavailable ? (
        <Alert severity="info" sx={{ mt: 2 }}>
          Docker socket not available. Mount <code>/var/run/docker.sock</code> to auto-detect interfaces.
        </Alert>
      ) : services.length === 0 ? (
        <Alert severity="info" sx={{ mt: 2 }}>
          No interfaces detected. Start your OpenMower services, or label containers with{' '}
          <code>openmower.ui=true</code>.
        </Alert>
      ) : (
        <Grid container spacing={2} sx={{ mt: 0.5 }}>
          {services.map((s) => (
            <Grid key={s.id} size={{ xs: 6, sm: 4, md: 3 }}>
              <ServiceCard service={s} />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  )
}
