import { useEffect, useState, useRef } from 'react'
import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Stack from '@mui/material/Stack'
import Divider from '@mui/material/Divider'
import Typography from '@mui/material/Typography'
import Tooltip from '@mui/material/Tooltip'
import { OpenMowerLogo } from './components/OpenMowerLogo'
import { ServicesSection } from './sections/ServicesSection'
import { LinksSection } from './sections/LinksSection'
import { AnnouncementsSection } from './sections/AnnouncementsSection'
import { fetchConfig, type Config } from './api'

type OnlineState = 'online' | 'offline' | 'checking'

function OnlineDot({ state }: { state: OnlineState }) {
  const color =
    state === 'online'   ? '#2CC76B' :
    state === 'offline'  ? '#C93020' :
    '#9E9E9E'

  const glow =
    state === 'online'  ? '0 0 6px rgba(44,199,107,0.7)' :
    state === 'offline' ? '0 0 6px rgba(201,48,32,0.6)'  :
    'none'

  return (
    <Box
      sx={{
        width: 8,
        height: 8,
        borderRadius: '50%',
        bgcolor: color,
        boxShadow: glow,
        flexShrink: 0,
        transition: 'background-color 0.3s, box-shadow 0.3s',
      }}
    />
  )
}

function useHealthCheck(intervalMs = 5000): OnlineState {
  const [state, setState] = useState<OnlineState>('checking')
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const check = async () => {
    try {
      const res = await fetch('/api/health', { signal: AbortSignal.timeout(3000) })
      setState(res.ok ? 'online' : 'offline')
    } catch {
      setState('offline')
    }
  }

  useEffect(() => {
    check()
    timerRef.current = setInterval(check, intervalMs)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [intervalMs])

  return state
}

export function EntrypointPage() {
  const [config, setConfig] = useState<Config | null>(null)
  const onlineState = useHealthCheck()

  useEffect(() => {
    fetchConfig().then(setConfig).catch(() => {})
  }, [])

  const hostname = window.location.hostname
  const tooltipLabel =
    onlineState === 'online'   ? 'Mower reachable' :
    onlineState === 'offline'  ? 'Mower unreachable' :
    'Checking…'

  return (
    <>
      <AppBar
        position="sticky"
        sx={{
          backgroundColor: '#181C19',
          borderBottom: '1px solid #343C39',
          boxShadow: 'none',
        }}
      >
        <Toolbar sx={{ gap: 2 }}>
          <OpenMowerLogo color="white" style={{ height: 28, width: 'auto' }} />
          <Box sx={{ flex: 1 }} />
          <Tooltip title={tooltipLabel} placement="bottom">
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body2" sx={{ color: '#9AABA5', fontFamily: 'var(--font-mono)' }}>
                {hostname}
              </Typography>
              <OnlineDot state={onlineState} />
            </Box>
          </Tooltip>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Stack spacing={8}>
          <ServicesSection />
          <LinksSection config={config} />
          <AnnouncementsSection />
        </Stack>
      </Container>

      <Divider />
      <Box component="footer" sx={{ py: 4, textAlign: 'center' }}>
        <Typography variant="body2" color="text.disabled">
          {config?.site?.title ?? 'OpenMower'} — Open Source RTK GPS Robotic Lawn Mower
        </Typography>
      </Box>
    </>
  )
}
