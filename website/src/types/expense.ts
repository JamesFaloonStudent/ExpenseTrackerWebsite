export interface Expense {
    id: string
    name: string
    s3ReceiptKey: string
    value: number

}

export interface ExpenseUpdateRecord {
    name: string
    value: string
}
