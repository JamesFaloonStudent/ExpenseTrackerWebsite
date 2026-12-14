import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Alert, Box, Button, TextField, Typography } from '@mui/material';
import type { Expense } from '../types/expense';
import { useExpense } from '../hooks/useExpense';
export function ViewExpensePage() {

    const [expense, setExpense] = useState<Expense>();
    const [error, setError] = useState<string | null>(null);
    const [receipt, setReceipt] = useState<{ id: string; url?: string }>();
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const [editName, setEditName] = useState('');
    const [editValue, setEditValue] = useState('');   // keep as a string while typing
    const [updating, setUpdating] = useState(false);
    const [updateError, setUpdateError] = useState<string | null>(null);
    const navigate = useNavigate();

    const { getExpenseByName, s3PresignedUrlGet, updateExpense, deleteExpense } = useExpense();
    const { name } = useParams<{ name: string }>();

    useEffect(() => {
        if (!name) return;

        // Ignore a response that arrives after the name has changed
        let ignore = false;

        getExpenseByName(name)
            .then((data) => {
                if (ignore) return;
                setExpense(data);
                setEditName(data.name);
                setEditValue(String(data.value));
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

    // Numbers are compared so that 12.50 and 12.5 don't count as a change
    const hasChanges = !!expense &&
        (editName.trim() !== expense.name || Number(editValue) !== Number(expense.value));
    const isValid = editName.trim() !== '' && editValue !== '' && Number(editValue) >= 0;

    const handleUpdate = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();  // must run before the first await, or the page reloads

        // Pressing Enter submits the form even when the button is hidden
        if (!expense || !hasChanges || !isValid || updating || deleting) return;

        setUpdateError(null);
        setUpdating(true);

        try {
            await updateExpense(expense.id, { name: editName.trim(), value: editValue });
            navigate('/');
        } catch (err) {
            console.error('Error updating expense:', err);
            setUpdateError('Could not update this expense');
            setUpdating(false);
        }
    };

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
                    <Box component="form" onSubmit={handleUpdate} sx={{ maxWidth: 400, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            label="Name"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            required
                        />

                        <TextField
                            label="Value"
                            type="number"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            required
                            slotProps={{
                                htmlInput: { step: '0.01', min: 0 },   // allows decimals like 12.50
                            }}
                        />

                        {updateError && <Alert severity="error">{updateError}</Alert>}

                        {hasChanges && (
                            <Button
                                type="submit"
                                variant="contained"
                                disabled={!isValid || updating || deleting}
                                sx={{ alignSelf: 'flex-start' }}
                            >
                                {updating ? 'Updating...' : 'Update Expense'}
                            </Button>
                        )}
                    </Box>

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
                        disabled={deleting || updating}
                        sx={{ alignSelf: 'flex-start' }}
                    >
                        {deleting ? 'Deleting...' : 'Delete Expense'}
                    </Button>
                </>
            )}
        </Box>
    )
}
