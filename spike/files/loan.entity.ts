export interface Loan {
  id: string;
  bookId: string;
  memberId: string;
  dueAt: Date;
  renewalsLeft: number;
  tags: string[];
  status: "active" | "returned" | "overdue";
  notes?: string;
}
