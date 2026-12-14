import type { Expense, ExpenseUpdateRecord } from "../types/expense";

// TODO : create types for expense and expense list and the hooks to manage them

type PresignedUpload = {
    upload_url: string;
    key: string;
};

async function fetchExpenseNames() {
    try {
        const res = await fetch('/api/expenses/names');
        if (!res.ok) {
            throw new Error('Failed to fetch expense names');
        }
        const data = await res.json();
        return data;
    } catch (error) {
        console.error('Error fetching expense names:', error);
    }
}

// The functions below throw on failure so the caller can stop and show the error

async function getPresignedUrl(contentType: string): Promise<PresignedUpload> {
    const res = await fetch('/api/s3/presignedUrl/upload', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content_type: contentType }),
    });

    if (!res.ok) {
        throw new Error(`Failed to get upload URL (${res.status})`);
    }

    return res.json();
}

async function uploadFileToS3(uploadUrl: string, file: File) {
    const res = await fetch(uploadUrl, {
        method: 'PUT',
        headers: {
            'Content-Type': file.type,
        },
        body: file,
    });

    if (!res.ok) {
        throw new Error(`Failed to upload file to S3 (${res.status})`);
    }
}

async function addExpense(name: string, value: string, s3ReceiptKey: string) {
    // The trailing slash matters: without it the API answers with a redirect
    const res = await fetch('/api/expenses/', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, value, s3ReceiptKey }),
    });

    if (!res.ok) {
        throw new Error(`Failed to add expense (${res.status})`);
    }
}


async function getExpenseByName(name: string): Promise<Expense> {
    const res = await fetch(`/api/expenses/expensename/${encodeURIComponent(name)}`);

    if (!res.ok) {
        throw new Error(`Failed to get expense ${res.status}`)
    }

    const data: Expense = await res.json();
    return data;
}


async function s3PresignedUrlGet(id: string): Promise<string> {
    const res = await fetch(`/api/s3/presignedUrl/get/${encodeURIComponent(id)}`);

    if (!res.ok) {
        throw new Error(`Failed to get receipt URL (${res.status})`);
    }

    // The API answers with the URL as a JSON string
    return res.json();
}


async function updateExpense(id: string, expense: ExpenseUpdateRecord): Promise<Expense> {
    const res = await fetch(`/api/expenses/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(expense),
    });

    if (!res.ok) {
        throw new Error(`Failed to update expense (${res.status})`);
    }

    return res.json();
}


// The API also removes the receipt image from S3
async function deleteExpense(id: string) {
    const res = await fetch(`/api/expenses/${encodeURIComponent(id)}`, {
        method: 'DELETE',
    });

    if (!res.ok) {
        throw new Error(`Failed to delete expense (${res.status})`);
    }
}

export function useExpense() {
    return {
        fetchExpenseNames,
        getPresignedUrl,
        uploadFileToS3,
        addExpense,
        getExpenseByName,
        s3PresignedUrlGet,
        updateExpense,
        deleteExpense
    };
}
