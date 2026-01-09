import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { BugService } from '../../services/bug.service';
import { Bug, BugStatus, BugPriority } from '../../models/bug.model';

@Component({
  selector: 'app-bug-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="bug-list-container">
      <div class="list-header">
        <h1>Bug List</h1>
        <button class="btn-primary" routerLink="/bug/new">
          <span class="icon">➕</span> Create New Bug
        </button>
      </div>

      <!-- Filters and Search -->
      <div class="filters-section">
        <div class="search-box">
          <span class="search-icon">🔍</span>
          <input 
            type="text" 
            placeholder="Search bugs..." 
            [(ngModel)]="searchTerm"
            (input)="onSearch()"
          />
        </div>

        <div class="filter-group">
          <label>Status:</label>
          <select [(ngModel)]="selectedStatus" (change)="onFilterChange()">
            <option value="">All Statuses</option>
            <option value="Open">Open</option>
            <option value="Work In Progress">Work In Progress</option>
            <option value="Hold">Hold</option>
            <option value="Rejected">Rejected</option>
            <option value="Closed">Closed</option>
          </select>
        </div>

        <div class="filter-group">
          <label>Priority:</label>
          <select [(ngModel)]="selectedPriority" (change)="onFilterChange()">
            <option value="">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>
        </div>

        <div class="filter-group">
          <label>Sort By:</label>
          <select [(ngModel)]="sortBy" (change)="onSortChange()">
            <option value="date-desc">Newest First</option>
            <option value="date-asc">Oldest First</option>
            <option value="priority">Priority</option>
            <option value="status">Status</option>
          </select>
        </div>
      </div>

      <!-- Bug Count -->
      <div class="bug-count">
        Showing {{ filteredBugs.length }} of {{ allBugs.length }} bugs
      </div>

      <!-- Bug Cards -->
      <div class="bugs-grid">
        <div *ngFor="let bug of filteredBugs" class="bug-card" (click)="viewBug(bug.id)">
          <div class="bug-header">
            <h3>{{ bug.title }}</h3>
            <div class="bug-id">#{{ bug.id }}</div>
          </div>

          <p class="bug-description">{{ bug.description }}</p>

          <div class="bug-meta">
            <span class="status-badge" [ngClass]="getStatusClass(bug.status)">
              {{ bug.status }}
            </span>
            <span class="priority-badge" [ngClass]="getPriorityClass(bug.priority)">
              {{ bug.priority }}
            </span>
          </div>

          <div class="bug-tags">
            <span *ngFor="let tag of bug.tags" class="tag">{{ tag }}</span>
          </div>

          <div class="bug-footer">
            <div class="assignee">
              <span class="icon">👤</span> {{ bug.assignee }}
            </div>
            <div class="date">
              {{ bug.updatedDate | date:'MMM d, y' }}
            </div>
          </div>

          <div class="bug-actions" (click)="$event.stopPropagation()">
            <button class="action-btn edit" (click)="editBug(bug.id)" title="Edit">
              ✏️
            </button>
            <button class="action-btn delete" (click)="confirmDelete(bug)" title="Delete">
              🗑️
            </button>
            <div class="status-dropdown">
              <button class="action-btn status" title="Change Status">⚡</button>
              <div class="status-menu">
                <button *ngFor="let status of statuses" 
                        (click)="updateStatus(bug.id, status)"
                        [class.active]="bug.status === status">
                  {{ status }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div *ngIf="filteredBugs.length === 0" class="empty-state">
        <div class="empty-icon">🔍</div>
        <h3>No bugs found</h3>
        <p>Try adjusting your filters or create a new bug</p>
        <button class="btn-primary" routerLink="/bug/new">Create New Bug</button>
      </div>

      <!-- Delete Confirmation Modal -->
      <div *ngIf="bugToDelete" class="modal-overlay" (click)="cancelDelete()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <h3>Confirm Delete</h3>
          <p>Are you sure you want to delete this bug?</p>
          <p class="bug-title">"{{ bugToDelete.title }}"</p>
          <div class="modal-actions">
            <button class="btn-secondary" (click)="cancelDelete()">Cancel</button>
            <button class="btn-danger" (click)="deleteBug()">Delete</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .bug-list-container {
      padding: 2rem;
      max-width: 1400px;
      margin: 0 auto;
      animation: fadeIn 0.5s ease-in;
    }

    .list-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }

    .list-header h1 {
      font-size: 2rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      padding: 0.75rem 1.5rem;
      border-radius: 10px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      transition: all 0.3s ease;
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-lg);
    }

    .filters-section {
      background: var(--card-bg);
      padding: 1.5rem;
      border-radius: 12px;
      margin-bottom: 1.5rem;
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
      box-shadow: var(--shadow-sm);
    }

    .search-box {
      flex: 1;
      min-width: 250px;
      position: relative;
    }

    .search-icon {
      position: absolute;
      left: 1rem;
      top: 50%;
      transform: translateY(-50%);
      font-size: 1.2rem;
    }

    .search-box input {
      width: 100%;
      padding: 0.75rem 1rem 0.75rem 3rem;
      border: 2px solid var(--border-color);
      border-radius: 10px;
      font-size: 1rem;
      background: var(--bg-primary);
      color: var(--text-primary);
      transition: all 0.3s ease;
    }

    .search-box input:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }

    .filter-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .filter-group label {
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--text-secondary);
    }

    .filter-group select {
      padding: 0.75rem 1rem;
      border: 2px solid var(--border-color);
      border-radius: 10px;
      font-size: 1rem;
      background: var(--bg-primary);
      color: var(--text-primary);
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .filter-group select:focus {
      outline: none;
      border-color: #667eea;
    }

    .bug-count {
      margin-bottom: 1rem;
      color: var(--text-secondary);
      font-size: 0.95rem;
    }

    .bugs-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .bug-card {
      background: var(--card-bg);
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: var(--shadow-md);
      cursor: pointer;
      transition: all 0.3s ease;
      position: relative;
      border: 2px solid transparent;
    }

    .bug-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--shadow-lg);
      border-color: #667eea;
    }

    .bug-header {
      display: flex;
      justify-content: space-between;
      align-items: start;
      margin-bottom: 0.75rem;
    }

    .bug-header h3 {
      margin: 0;
      font-size: 1.2rem;
      color: var(--text-primary);
      flex: 1;
    }

    .bug-id {
      background: var(--bg-secondary);
      padding: 0.25rem 0.75rem;
      border-radius: 6px;
      font-size: 0.85rem;
      color: var(--text-tertiary);
      font-weight: 600;
    }

    .bug-description {
      color: var(--text-secondary);
      margin-bottom: 1rem;
      line-height: 1.5;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .bug-meta {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1rem;
      flex-wrap: wrap;
    }

    .status-badge, .priority-badge {
      padding: 0.4rem 0.9rem;
      border-radius: 8px;
      font-size: 0.85rem;
      font-weight: 600;
    }

    .status-badge.status-open {
      background: rgba(59, 130, 246, 0.1);
      color: #3b82f6;
    }

    .status-badge.status-wip {
      background: rgba(245, 158, 11, 0.1);
      color: #f59e0b;
    }

    .status-badge.status-hold {
      background: rgba(139, 92, 246, 0.1);
      color: #8b5cf6;
    }

    .status-badge.status-rejected {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
    }

    .status-badge.status-closed {
      background: rgba(16, 185, 129, 0.1);
      color: #10b981;
    }

    .priority-badge.priority-low {
      background: rgba(16, 185, 129, 0.1);
      color: #10b981;
    }

    .priority-badge.priority-medium {
      background: rgba(245, 158, 11, 0.1);
      color: #f59e0b;
    }

    .priority-badge.priority-high {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
    }

    .priority-badge.priority-critical {
      background: rgba(220, 38, 38, 0.2);
      color: #dc2626;
    }

    .bug-tags {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
      margin-bottom: 1rem;
    }

    .tag {
      background: var(--bg-secondary);
      padding: 0.25rem 0.75rem;
      border-radius: 6px;
      font-size: 0.8rem;
      color: var(--text-tertiary);
    }

    .bug-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 1rem;
      border-top: 1px solid var(--border-color);
      margin-bottom: 0.75rem;
      font-size: 0.9rem;
      color: var(--text-tertiary);
    }

    .assignee {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .bug-actions {
      display: flex;
      gap: 0.5rem;
      justify-content: flex-end;
    }

    .action-btn {
      background: var(--bg-secondary);
      border: none;
      padding: 0.5rem 0.75rem;
      border-radius: 8px;
      cursor: pointer;
      font-size: 1rem;
      transition: all 0.3s ease;
    }

    .action-btn:hover {
      transform: scale(1.1);
    }

    .action-btn.edit:hover {
      background: rgba(59, 130, 246, 0.2);
    }

    .action-btn.delete:hover {
      background: rgba(239, 68, 68, 0.2);
    }

    .status-dropdown {
      position: relative;
    }

    .status-dropdown:hover .status-menu {
      display: flex;
    }

    .status-menu {
      display: none;
      flex-direction: column;
      position: absolute;
      bottom: 100%;
      right: 0;
      background: var(--card-bg);
      border-radius: 8px;
      box-shadow: var(--shadow-lg);
      padding: 0.5rem;
      gap: 0.25rem;
      min-width: 180px;
      z-index: 10;
      margin-bottom: 0.5rem;
    }

    .status-menu button {
      background: transparent;
      border: none;
      padding: 0.5rem 1rem;
      text-align: left;
      cursor: pointer;
      border-radius: 6px;
      color: var(--text-primary);
      transition: all 0.2s ease;
    }

    .status-menu button:hover {
      background: var(--bg-secondary);
    }

    .status-menu button.active {
      background: rgba(102, 126, 234, 0.1);
      color: #667eea;
      font-weight: 600;
    }

    .empty-state {
      text-align: center;
      padding: 4rem 2rem;
      background: var(--card-bg);
      border-radius: 12px;
      box-shadow: var(--shadow-sm);
    }

    .empty-icon {
      font-size: 4rem;
      margin-bottom: 1rem;
    }

    .empty-state h3 {
      font-size: 1.5rem;
      margin-bottom: 0.5rem;
      color: var(--text-primary);
    }

    .empty-state p {
      color: var(--text-secondary);
      margin-bottom: 1.5rem;
    }

    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      animation: fadeIn 0.2s ease-in;
    }

    .modal-content {
      background: var(--card-bg);
      padding: 2rem;
      border-radius: 16px;
      max-width: 500px;
      width: 90%;
      box-shadow: var(--shadow-xl);
      animation: slideUp 0.3s ease-out;
    }

    .modal-content h3 {
      margin: 0 0 1rem 0;
      color: var(--text-primary);
    }

    .modal-content p {
      color: var(--text-secondary);
      margin-bottom: 0.5rem;
    }

    .bug-title {
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 1.5rem;
    }

    .modal-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
    }

    .btn-secondary {
      background: var(--bg-secondary);
      color: var(--text-primary);
      border: none;
      padding: 0.75rem 1.5rem;
      border-radius: 10px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .btn-danger {
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
      color: white;
      border: none;
      padding: 0.75rem 1.5rem;
      border-radius: 10px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .btn-secondary:hover, .btn-danger:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-md);
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes slideUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @media (max-width: 768px) {
      .bug-list-container {
        padding: 1rem;
      }

      .list-header {
        flex-direction: column;
        gap: 1rem;
        align-items: stretch;
      }

      .bugs-grid {
        grid-template-columns: 1fr;
      }

      .filters-section {
        flex-direction: column;
      }
    }
  `]
})
export class BugListComponent implements OnInit {
  allBugs: Bug[] = [];
  filteredBugs: Bug[] = [];
  searchTerm = '';
  selectedStatus = '';
  selectedPriority = '';
  sortBy = 'date-desc';
  bugToDelete: Bug | null = null;
  
  statuses: BugStatus[] = ['Open', 'Work In Progress', 'Hold', 'Rejected', 'Closed'];

  constructor(
    private bugService: BugService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.loadBugs();
    
    // Check for status query param
    this.route.queryParams.subscribe(params => {
      if (params['status']) {
        this.selectedStatus = params['status'];
        this.onFilterChange();
      }
    });
  }

  loadBugs(): void {
    this.bugService.getBugs().subscribe(bugs => {
      this.allBugs = bugs;
      this.applyFilters();
    });
  }

  onSearch(): void {
    this.applyFilters();
  }

  onFilterChange(): void {
    this.applyFilters();
  }

  onSortChange(): void {
    this.sortBugs();
  }

  applyFilters(): void {
    let filtered = [...this.allBugs];

    // Search filter
    if (this.searchTerm) {
      filtered = this.bugService.searchBugs(this.searchTerm);
    }

    // Status filter
    if (this.selectedStatus) {
      filtered = filtered.filter(b => b.status === this.selectedStatus);
    }

    // Priority filter
    if (this.selectedPriority) {
      filtered = filtered.filter(b => b.priority === this.selectedPriority);
    }

    this.filteredBugs = filtered;
    this.sortBugs();
  }

  sortBugs(): void {
    switch (this.sortBy) {
      case 'date-desc':
        this.filteredBugs.sort((a, b) => 
          new Date(b.updatedDate).getTime() - new Date(a.updatedDate).getTime()
        );
        break;
      case 'date-asc':
        this.filteredBugs.sort((a, b) => 
          new Date(a.updatedDate).getTime() - new Date(b.updatedDate).getTime()
        );
        break;
      case 'priority':
        const priorityOrder = { 'Critical': 0, 'High': 1, 'Medium': 2, 'Low': 3 };
        this.filteredBugs.sort((a, b) => 
          priorityOrder[a.priority] - priorityOrder[b.priority]
        );
        break;
      case 'status':
        this.filteredBugs.sort((a, b) => a.status.localeCompare(b.status));
        break;
    }
  }

  viewBug(id: number): void {
    this.router.navigate(['/bug', id]);
  }

  editBug(id: number): void {
    this.router.navigate(['/bug', id, 'edit']);
  }

  confirmDelete(bug: Bug): void {
    this.bugToDelete = bug;
  }

  cancelDelete(): void {
    this.bugToDelete = null;
  }

  deleteBug(): void {
    if (this.bugToDelete) {
      this.bugService.deleteBug(this.bugToDelete.id);
      this.bugToDelete = null;
      this.loadBugs();
    }
  }

  updateStatus(id: number, status: BugStatus): void {
    this.bugService.updateBugStatus(id, status);
    this.loadBugs();
  }

  getStatusClass(status: string): string {
    return 'status-' + status.toLowerCase().replace(/\s+/g, '-');
  }

  getPriorityClass(priority: string): string {
    return 'priority-' + priority.toLowerCase();
  }
}
