import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import Typography from '@mui/material/Typography'
import * as MuiIcons from '@mui/icons-material'
import type { Service } from '../api'

function DynamicIcon({ name }: { name: string }) {
  const Icon = (MuiIcons as Record<string, React.ElementType>)[name]
  if (!Icon) {
    const Fallback = MuiIcons.OpenInNew
    return <Fallback sx={{ fontSize: 32, color: 'primary.main' }} />
  }
  return <Icon sx={{ fontSize: 32, color: 'primary.main' }} />
}

export function ServiceCard({ service }: { service: Service }) {
  return (
    <Card
      variant="outlined"
      sx={{
        position: 'relative',
        bgcolor: 'background.surface2',
        border: '1px solid #E0E0E0',
        borderRadius: 3,
        transition: 'border-color 0.15s, box-shadow 0.15s',
        '&:hover': {
          border: '1px solid #2CC76B',
          boxShadow: '0 4px 16px rgba(44,199,107,0.12)',
        },
      }}
    >
      <CardActionArea
        component="a"
        href={service.url}
        target="_blank"
        rel="noopener noreferrer"
        sx={{ p: '20px 22px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 1.5, height: '100%' }}
      >
        <DynamicIcon name={service.icon} />
        <Box>
          <Typography variant="h5" sx={{ mb: 0.5 }}>
            {service.name}
          </Typography>
          {service.description && (
            <Typography variant="body2" color="text.secondary">
              {service.description}
            </Typography>
          )}
        </Box>
      </CardActionArea>
    </Card>
  )
}
