import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import Typography from '@mui/material/Typography'
import Tooltip from '@mui/material/Tooltip'
import type { Announcement } from '../api'

function relativeDate(iso: string | null): string {
  if (!iso) return ''
  const diff = Date.now() - new Date(iso).getTime()
  const days = Math.floor(diff / 86400000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 30) return `${days} days ago`
  const months = Math.floor(days / 30)
  if (months < 12) return `${months} month${months > 1 ? 's' : ''} ago`
  const years = Math.floor(months / 12)
  return `${years} year${years > 1 ? 's' : ''} ago`
}

function absoluteDate(iso: string | null): string {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
}

export function AnnouncementCard({ announcement }: { announcement: Announcement }) {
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
        href={announcement.url}
        target="_blank"
        rel="noopener noreferrer"
        sx={{ p: '20px 22px', display: 'flex', flexDirection: 'row', gap: 2.5, alignItems: 'flex-start' }}
      >
        {announcement.image && (
          <Box
            component="img"
            src={announcement.image}
            alt=""
            sx={{
              width: 80,
              height: 80,
              objectFit: 'cover',
              borderRadius: 2,
              flexShrink: 0,
            }}
          />
        )}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2, mb: 0.75 }}>
            <Typography variant="h5" sx={{ lineHeight: 1.3 }}>
              {announcement.title}
            </Typography>
            {announcement.published && (
              <Tooltip title={absoluteDate(announcement.published)} placement="top">
                <Typography variant="caption" color="text.disabled" sx={{ flexShrink: 0, letterSpacing: '0.08em' }}>
                  {relativeDate(announcement.published).toUpperCase()}
                </Typography>
              </Tooltip>
            )}
          </Box>
          {announcement.summary && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}
            >
              {announcement.summary}
            </Typography>
          )}
        </Box>
      </CardActionArea>
    </Card>
  )
}
