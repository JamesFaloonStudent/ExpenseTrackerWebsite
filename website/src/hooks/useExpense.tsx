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

export function useExpense() {
    return {
        fetchExpenseNames,
        getPresignedUrl,
        uploadFileToS3,
        addExpense,
    };
}
