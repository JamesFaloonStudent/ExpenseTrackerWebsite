import { Table, TableHead, TableBody, TableRow, TableCell, Button } from '@mui/material'
import { Link } from 'react-router'

type ExpenseTableProps = {
  names: string[]
}

export function ExpenseTable({ names }: ExpenseTableProps) {
  return (
    <Table>
      <TableHead>
        <TableRow>
          <TableCell>Name</TableCell>
          <TableCell>Actions</TableCell>
        </TableRow>
      </TableHead>

      <TableBody>
        {names.map((expenseName) => (
          <TableRow key={expenseName}>
            <TableCell>{expenseName}</TableCell>
            <TableCell>
              <Button
                variant="contained"
                component={Link}
                to={`/edit/${encodeURIComponent(expenseName)}`}
              >
                Edit
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}