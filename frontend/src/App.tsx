import { ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import { openMowerTheme } from './theme'
import { EntrypointPage } from './EntrypointPage'

export default function App() {
  return (
    <ThemeProvider theme={openMowerTheme}>
      <CssBaseline />
      <EntrypointPage />
    </ThemeProvider>
  )
}
