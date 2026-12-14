import { AppBar, Toolbar, Typography, Button } from '@mui/material'
import { Link } from 'react-router'



export function Header() {

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          Expense Tracker
        </Typography>

        <Button color="inherit" component={Link} to="/">
          Home
        </Button>
      </Toolbar>
    </AppBar>

  )



}