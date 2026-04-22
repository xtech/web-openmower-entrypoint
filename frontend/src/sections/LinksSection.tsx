import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid2'
import { type Config } from '../api'
import { LinkCard } from '../components/LinkCard'
import { SectionLabel } from '../components/SectionLabel'

export function LinksSection({ config }: { config: Config | null }) {
  if (!config?.links?.length) return null

  return (
    <Box>
      <SectionLabel>Quick Links</SectionLabel>
      <Grid container spacing={2} sx={{ mt: 0.5 }}>
        {config.links.map((link) => (
          <Grid key={link.url} size={{ xs: 6, sm: 4, md: 3 }}>
            <LinkCard link={link} />
          </Grid>
        ))}
      </Grid>
    </Box>
  )
}
