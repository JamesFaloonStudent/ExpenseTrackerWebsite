import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Alert, Box, Button, Typography } from '@mui/material';
import type { Expense } from '../types/expense';
import { useExpense } from '../hooks/useExpense';
export function ViewExpensePage() {

    const [expense, setExpense] = useState<Expense>();
    const [error, setError] = useState<string | null>(null);
    const [receipt, setReceipt] = useState<{ id: string; url?: string }>();
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const navigate = useNavigate();

    const { getExpenseByName, s3PresignedUrlGet, deleteExpense } = useExpense();
    const { name } = useParams<{ name: string }>();

    useEffect(() => {
        if (!name) return;

        // Ignore a response that arrives after the name has changed
        let ignore = false;

        getExpenseByName(name)
            .then((data) => {
                if (ignore) return;
                setExpense(data);
                setError(null);
            })
            .catch((err) => {
                console.error('Error fetching expense:', err);
                if (!ignore) setError('Could not load this expense');
            });

        return () => {
            ignore = true;
        };
    }, [name, getExpenseByName])

    const expenseId = expense?.id;

    useEffect(() => {
        if (!expenseId) return;

        let ignore = false;

        const loadReceipt = async () => {
            try {
                const url = await s3PresignedUrlGet(expenseId);
                if (!ignore) setReceipt({ id: expenseId, url });
            } catch (err) {
                console.error('Error fetching receipt:', err);
                // No url means the request failed
                if (!ignore) setReceipt({ id: expenseId });
            }
        };

        loadReceipt();

        return () => {
            ignore = true;
        };
    }, [expenseId, s3PresignedUrlGet])

    const handleDelete = async (id: string) => {
        setDeleteError(null);
        setDeleting(true);

        try {
            await deleteExpense(id);
            navigate('/');
        } catch (err) {
            console.error('Error deleting expense:', err);
            setDeleteError('Could not delete this expense');
            setDeleting(false);
        }
    };

    return (
        <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Typography variant="h5">Viewing Expense</Typography>

            {error ? (
                <Alert severity="error">{error}</Alert>
            ) : !expense ? (
                <Typography>Loading...</Typography>
            ) : (
                <>
                    <Typography>Name: {expense.name}</Typography>
                    <Typography>Value: ${Number(expense.value).toFixed(2)}</Typography>

                    {receipt?.id !== expense.id ? (
                        <Typography>Loading receipt...</Typography>
                    ) : !receipt.url ? (
                        <Alert severity="error">Could not load the receipt</Alert>
                    ) : (
                        <Box
                            component="img"
                            src={receipt.url}
                            alt={`Receipt for ${expense.name}`}
                            sx={{ maxWidth: '100%', maxHeight: 600, alignSelf: 'flex-start' }}
                        />
                    )}

                    {deleteError && <Alert severity="error">{deleteError}</Alert>}

                    <Button
                        variant="contained"
                        color="error"
                        onClick={() => handleDelete(expense.id)}
                        disabled={deleting}
                        sx={{ alignSelf: 'flex-start' }}
                    >
                        {deleting ? 'Deleting...' : 'Delete Expense'}
                    </Button>
                </>
            )}
        </Box>
    )
}
