import './Pages.css'
import {useState, useEffect} from 'react';
import { useExpense } from '../hooks/useExpense';
import { ExpenseTable } from '../components/Expensetable';
import { Button } from '@mui/material'
import { Link } from 'react-router'





export function HomePage() {
    const { fetchExpenseNames } = useExpense();
    const [expenseNames, setExpenseNames] = useState<string[]>([]);


    useEffect(() => {
    const fetchData = async () => {
        const names = await fetchExpenseNames();
        if (names) {
        setExpenseNames(names);
        }
    };

        fetchData();
    }, []);


    return (
    <>
        <ExpenseTable names={expenseNames} />

        <Button
            className="add-expense-button"
            variant="contained"
            component={Link}
            to={`/add`}
        > Add Expense </Button>
        
    </>
    )
}