import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Bug, BugStats, BugStatus } from '../models/bug.model';

@Injectable({
  providedIn: 'root'
})
export class BugService {
  private bugs: Bug[] = [];
  private bugsSubject = new BehaviorSubject<Bug[]>([]);
  private nextId = 1;
  
  // Connection pool simulation
  private maxPoolSize = 10;
  private activeConnections = 0;
  private connectionPoolSubject = new BehaviorSubject<{ active: number; max: number }>({
    active: 0,
    max: this.maxPoolSize
  });

  constructor() {
    this.initializeSampleData();
  }

  // Initialize with sample bugs
  private initializeSampleData(): void {
    const sampleBugs: Omit<Bug, 'id'>[] = [
      {
        title: 'Login page not responsive on mobile',
        description: 'The login form overflows on screens smaller than 375px. Need to fix responsive layout.',
        status: 'Open',
        priority: 'High',
        assignee: 'John Doe',
        createdDate: new Date('2026-01-05'),
        updatedDate: new Date('2026-01-05'),
        tags: ['UI', 'Mobile', 'Critical']
      },
      {
        title: 'API timeout on user profile fetch',
        description: 'User profile API endpoint times out after 30 seconds. Need to optimize database query.',
        status: 'Work In Progress',
        priority: 'Critical',
        assignee: 'Jane Smith',
        createdDate: new Date('2026-01-03'),
        updatedDate: new Date('2026-01-08'),
        tags: ['Backend', 'Performance', 'API']
      },
      {
        title: 'Dark mode toggle not persisting',
        description: 'User preference for dark mode is not saved in localStorage. Resets on page refresh.',
        status: 'Hold',
        priority: 'Medium',
        assignee: 'Mike Johnson',
        createdDate: new Date('2026-01-02'),
        updatedDate: new Date('2026-01-06'),
        tags: ['UI', 'Enhancement']
      },
      {
        title: 'Add export to PDF feature',
        description: 'Request to add PDF export functionality for reports. Not in current scope.',
        status: 'Rejected',
        priority: 'Low',
        assignee: 'Sarah Williams',
        createdDate: new Date('2025-12-28'),
        updatedDate: new Date('2026-01-04'),
        tags: ['Feature Request', 'Out of Scope']
      },
      {
        title: 'Fix typo in welcome email',
        description: 'Corrected spelling mistake in the welcome email template.',
        status: 'Closed',
        priority: 'Low',
        assignee: 'Tom Brown',
        createdDate: new Date('2025-12-30'),
        updatedDate: new Date('2026-01-02'),
        tags: ['Content', 'Email']
      },
      {
        title: 'Dashboard charts not loading',
        description: 'Analytics charts on dashboard fail to render when data exceeds 1000 records.',
        status: 'Open',
        priority: 'High',
        assignee: 'Emily Davis',
        createdDate: new Date('2026-01-07'),
        updatedDate: new Date('2026-01-07'),
        tags: ['Dashboard', 'Charts', 'Bug']
      },
      {
        title: 'Implement two-factor authentication',
        description: 'Add 2FA support for enhanced security. Currently in development phase.',
        status: 'Work In Progress',
        priority: 'High',
        assignee: 'Chris Wilson',
        createdDate: new Date('2026-01-01'),
        updatedDate: new Date('2026-01-09'),
        tags: ['Security', 'Authentication', 'Enhancement']
      },
      {
        title: 'Memory leak in notification service',
        description: 'Notification service causes memory leak due to unsubscribed observables.',
        status: 'Closed',
        priority: 'Critical',
        assignee: 'Alex Martinez',
        createdDate: new Date('2025-12-25'),
        updatedDate: new Date('2026-01-01'),
        tags: ['Performance', 'Memory', 'Critical']
      }
    ];

    sampleBugs.forEach(bug => this.createBug(bug));
  }

  // Simulate connection pool management
  private acquireConnection(): void {
    if (this.activeConnections < this.maxPoolSize) {
      this.activeConnections++;
      this.connectionPoolSubject.next({
        active: this.activeConnections,
        max: this.maxPoolSize
      });
    }
  }

  private releaseConnection(): void {
    if (this.activeConnections > 0) {
      this.activeConnections--;
      this.connectionPoolSubject.next({
        active: this.activeConnections,
        max: this.maxPoolSize
      });
    }
  }

  // Get connection pool status
  getConnectionPoolStatus(): Observable<{ active: number; max: number }> {
    return this.connectionPoolSubject.asObservable();
  }

  // CREATE
  createBug(bugData: Omit<Bug, 'id'>): Bug {
    this.acquireConnection();
    
    const newBug: Bug = {
      ...bugData,
      id: this.nextId++
    };
    
    this.bugs.push(newBug);
    this.bugsSubject.next([...this.bugs]);
    
    this.releaseConnection();
    return newBug;
  }

  // READ - Get all bugs
  getBugs(): Observable<Bug[]> {
    return this.bugsSubject.asObservable();
  }

  // READ - Get bug by ID
  getBugById(id: number): Bug | undefined {
    this.acquireConnection();
    const bug = this.bugs.find(b => b.id === id);
    this.releaseConnection();
    return bug;
  }

  // READ - Get bugs by status
  getBugsByStatus(status: BugStatus): Bug[] {
    this.acquireConnection();
    const filtered = this.bugs.filter(b => b.status === status);
    this.releaseConnection();
    return filtered;
  }

  // READ - Search bugs
  searchBugs(searchTerm: string): Bug[] {
    this.acquireConnection();
    const term = searchTerm.toLowerCase();
    const results = this.bugs.filter(b => 
      b.title.toLowerCase().includes(term) ||
      b.description.toLowerCase().includes(term) ||
      b.assignee.toLowerCase().includes(term) ||
      b.tags.some(tag => tag.toLowerCase().includes(term))
    );
    this.releaseConnection();
    return results;
  }

  // UPDATE
  updateBug(id: number, updates: Partial<Bug>): Bug | undefined {
    this.acquireConnection();
    
    const index = this.bugs.findIndex(b => b.id === id);
    if (index !== -1) {
      this.bugs[index] = {
        ...this.bugs[index],
        ...updates,
        id: this.bugs[index].id, // Ensure ID doesn't change
        updatedDate: new Date()
      };
      this.bugsSubject.next([...this.bugs]);
      this.releaseConnection();
      return this.bugs[index];
    }
    
    this.releaseConnection();
    return undefined;
  }

  // UPDATE - Change status
  updateBugStatus(id: number, status: BugStatus): Bug | undefined {
    return this.updateBug(id, { status });
  }

  // DELETE
  deleteBug(id: number): boolean {
    this.acquireConnection();
    
    const index = this.bugs.findIndex(b => b.id === id);
    if (index !== -1) {
      this.bugs.splice(index, 1);
      this.bugsSubject.next([...this.bugs]);
      this.releaseConnection();
      return true;
    }
    
    this.releaseConnection();
    return false;
  }

  // Get statistics
  getStats(): BugStats {
    this.acquireConnection();
    
    const stats: BugStats = {
      open: this.bugs.filter(b => b.status === 'Open').length,
      workInProgress: this.bugs.filter(b => b.status === 'Work In Progress').length,
      hold: this.bugs.filter(b => b.status === 'Hold').length,
      rejected: this.bugs.filter(b => b.status === 'Rejected').length,
      closed: this.bugs.filter(b => b.status === 'Closed').length,
      total: this.bugs.length
    };
    
    this.releaseConnection();
    return stats;
  }
}
