import { AppBar, Toolbar, Typography, Button } from '@mui/material'



export function Header() {

    return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          Expense Tracker
        </Typography>
      </Toolbar>
    </AppBar>

    )

     

}