import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import Typography from '@mui/material/Typography'
import * as MuiIcons from '@mui/icons-material'
import type { Link } from '../api'

function DynamicIcon({ name }: { name: string }) {
  const Icon = (MuiIcons as Record<string, React.ElementType>)[name]
  const Fallback = MuiIcons.OpenInNew
  const Component = Icon ?? Fallback
  return <Component sx={{ fontSize: 24, color: 'primary.main' }} />
}

export function LinkCard({ link }: { link: Link }) {
  return (
    <Card
      variant="outlined"
      sx={{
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
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
        sx={{ px: 2.5, py: 2, display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 1.5 }}
      >
        <DynamicIcon name={link.icon} />
        <Typography variant="h6" sx={{ fontWeight: 500 }}>
          {link.name}
        </Typography>
      </CardActionArea>
    </Card>
  )
}
