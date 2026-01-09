export type BugStatus = 'Open' | 'Work In Progress' | 'Hold' | 'Rejected' | 'Closed';
export type BugPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export interface Bug {
  id: number;
  title: string;
  description: string;
  status: BugStatus;
  priority: BugPriority;
  assignee: string;
  createdDate: Date;
  updatedDate: Date;
  tags: string[];
}

export interface BugStats {
  open: number;
  workInProgress: number;
  hold: number;
  rejected: number;
  closed: number;
  total: number;
}
