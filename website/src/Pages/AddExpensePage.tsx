import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Alert, Box, Button, TextField, Typography } from '@mui/material';
import { useExpense } from '../hooks/useExpense';

export function AddExpensePage() {

    const [name, setName] = useState('')
    const [value, setValue] = useState('')   // keep as a string while typing
    const [file, setFile] = useState<File | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [submitting, setSubmitting] = useState(false)
    const { getPresignedUrl, uploadFileToS3, addExpense } = useExpense();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();  // must run before the first await, or the page reloads

        if (!file) {
            setError('Please choose an image of the receipt');
            return;
        }

        setError(null);
        setSubmitting(true);

        try {
            const { upload_url, key } = await getPresignedUrl(file.type);
            await uploadFileToS3(upload_url, file);
            await addExpense(name.trim(), value, key);
            navigate('/');
        } catch (err) {
            console.error('Error during file upload or expense addition:', err);
            setError(err instanceof Error ? err.message : 'Something went wrong');
            setSubmitting(false);
        }
    };

    return (
        <Box component="form" onSubmit={handleSubmit} sx={{ p: 3, maxWidth: 400, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Typography variant="h5">Add Expense</Typography>

            {error && <Alert severity="error">{error}</Alert>}

            <TextField
                label="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
            />

            <Button component="label" variant="outlined">
                {file ? file.name : 'Upload image'}
                <input type="file" hidden accept="image/png, image/jpeg" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            </Button>

            <TextField
                label="Value"
                type="number"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                required
                slotProps={{
                    htmlInput: { step: '0.01', min: 0 },   // allows decimals like 12.50
                }}
            />

            <Button type="submit" variant="contained" disabled={submitting}>
                {submitting ? 'Saving...' : 'Add Expense'}
            </Button>
        </Box>
    )
}
