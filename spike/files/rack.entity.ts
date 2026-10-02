/*
 * A storage rack holding copies within a branch.
 */
export interface Rack {
  id: string;
  capacity: number;
  branchId: string;
}
