import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { BugService } from '../../services/bug.service';
import { Bug, BugStatus } from '../../models/bug.model';

@Component({
  selector: 'app-bug-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="detail-container" *ngIf="bug">
      <div class="detail-header">
        <button class="btn-back" routerLink="/bugs">← Back to List</button>
        <div class="header-actions">
          <button class="btn-edit" [routerLink]="['/bug', bug.id, 'edit']">
            ✏️ Edit
          </button>
          <button class="btn-delete" (click)="confirmDelete()">
            🗑️ Delete
          </button>
        </div>
      </div>

      <div class="bug-detail-card">
        <div class="bug-title-section">
          <div class="bug-id-badge">#{{ bug.id }}</div>
          <h1>{{ bug.title }}</h1>
        </div>

        <div class="bug-meta-bar">
          <div class="status-badge" [ngClass]="getStatusClass(bug.status)">
            {{ bug.status }}
          </div>
          <div class="priority-badge" [ngClass]="getPriorityClass(bug.priority)">
            {{ bug.priority }} Priority
          </div>
        </div>

        <div class="bug-description-section">
          <h3>Description</h3>
          <p>{{ bug.description }}</p>
        </div>

        <div class="bug-info-grid">
          <div class="info-item">
            <span class="info-label">Assignee</span>
            <span class="info-value">
              <span class="icon">👤</span> {{ bug.assignee }}
            </span>
          </div>

          <div class="info-item">
            <span class="info-label">Created</span>
            <span class="info-value">{{ bug.createdDate | date:'medium' }}</span>
          </div>

          <div class="info-item">
            <span class="info-label">Last Updated</span>
            <span class="info-value">{{ bug.updatedDate | date:'medium' }}</span>
          </div>

          <div class="info-item">
            <span class="info-label">Status</span>
            <span class="info-value">{{ bug.status }}</span>
          </div>
        </div>

        <div class="bug-tags-section" *ngIf="bug.tags.length > 0">
          <h3>Tags</h3>
          <div class="tags-list">
            <span *ngFor="let tag of bug.tags" class="tag">{{ tag }}</span>
          </div>
        </div>

        <div class="status-change-section">
          <h3>Change Status</h3>
          <div class="status-buttons">
            <button 
              *ngFor="let status of statuses"
              class="status-btn"
              [class.active]="bug.status === status"
              [ngClass]="getStatusClass(status)"
              (click)="updateStatus(status)"
            >
              {{ status }}
            </button>
          </div>
        </div>

        <div class="activity-timeline">
          <h3>Activity Timeline</h3>
          <div class="timeline">
            <div class="timeline-item">
              <div class="timeline-dot created"></div>
              <div class="timeline-content">
                <strong>Bug Created</strong>
                <p>{{ bug.createdDate | date:'medium' }}</p>
              </div>
            </div>
            <div class="timeline-item" *ngIf="bug.updatedDate.getTime() !== bug.createdDate.getTime()">
              <div class="timeline-dot updated"></div>
              <div class="timeline-content">
                <strong>Last Updated</strong>
                <p>{{ bug.updatedDate | date:'medium' }}</p>
              </div>
            </div>
            <div class="timeline-item" *ngIf="bug.status === 'Closed'">
              <div class="timeline-dot closed"></div>
              <div class="timeline-content">
                <strong>Bug Closed</strong>
                <p>Issue resolved and closed</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Delete Confirmation Modal -->
      <div *ngIf="showDeleteModal" class="modal-overlay" (click)="cancelDelete()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <h3>Confirm Delete</h3>
          <p>Are you sure you want to delete this bug?</p>
          <p class="bug-title">"{{ bug.title }}"</p>
          <p class="warning">This action cannot be undone.</p>
          <div class="modal-actions">
            <button class="btn-secondary" (click)="cancelDelete()">Cancel</button>
            <button class="btn-danger" (click)="deleteBug()">Delete</button>
          </div>
        </div>
      </div>
    </div>

    <div class="not-found" *ngIf="!bug && !loading">
      <div class="not-found-icon">🔍</div>
      <h2>Bug Not Found</h2>
      <p>The bug you're looking for doesn't exist.</p>
      <button class="btn-primary" routerLink="/bugs">Back to Bug List</button>
    </div>
  `,
  styles: [`
    .detail-container {
      padding: 2rem;
      max-width: 1000px;
      margin: 0 auto;
      animation: fadeIn 0.5s ease-in;
    }

    .detail-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }

    .btn-back {
      background: var(--bg-secondary);
      color: var(--text-primary);
      border: none;
      padding: 0.75rem 1.5rem;
      border-radius: 10px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .btn-back:hover {
      transform: translateX(-4px);
      box-shadow: var(--shadow-md);
    }

    .header-actions {
      display: flex;
      gap: 1rem;
    }

    .btn-edit, .btn-delete {
      padding: 0.75rem 1.5rem;
      border-radius: 10px;
      border: none;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .btn-edit {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .btn-delete {
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
      color: white;
    }

    .btn-edit:hover, .btn-delete:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-lg);
    }

    .bug-detail-card {
      background: var(--card-bg);
      border-radius: 16px;
      padding: 2.5rem;
      box-shadow: var(--shadow-lg);
    }

    .bug-title-section {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    .bug-id-badge {
      background: var(--bg-secondary);
      padding: 0.5rem 1rem;
      border-radius: 8px;
      font-weight: 700;
      color: var(--text-tertiary);
      font-size: 1.1rem;
    }

    .bug-title-section h1 {
      margin: 0;
      font-size: 2rem;
      color: var(--text-primary);
      flex: 1;
    }

    .bug-meta-bar {
      display: flex;
      gap: 1rem;
      margin-bottom: 2rem;
    }

    .status-badge, .priority-badge {
      padding: 0.6rem 1.2rem;
      border-radius: 10px;
      font-weight: 600;
      font-size: 0.95rem;
    }

    .status-badge.status-open {
      background: rgba(59, 130, 246, 0.15);
      color: #3b82f6;
    }

    .status-badge.status-work-in-progress {
      background: rgba(245, 158, 11, 0.15);
      color: #f59e0b;
    }

    .status-badge.status-hold {
      background: rgba(139, 92, 246, 0.15);
      color: #8b5cf6;
    }

    .status-badge.status-rejected {
      background: rgba(239, 68, 68, 0.15);
      color: #ef4444;
    }

    .status-badge.status-closed {
      background: rgba(16, 185, 129, 0.15);
      color: #10b981;
    }

    .priority-badge.priority-low {
      background: rgba(16, 185, 129, 0.15);
      color: #10b981;
    }

    .priority-badge.priority-medium {
      background: rgba(245, 158, 11, 0.15);
      color: #f59e0b;
    }

    .priority-badge.priority-high {
      background: rgba(239, 68, 68, 0.15);
      color: #ef4444;
    }

    .priority-badge.priority-critical {
      background: rgba(220, 38, 38, 0.2);
      color: #dc2626;
    }

    .bug-description-section {
      margin-bottom: 2rem;
      padding-bottom: 2rem;
      border-bottom: 1px solid var(--border-color);
    }

    .bug-description-section h3 {
      color: var(--text-primary);
      margin-bottom: 1rem;
      font-size: 1.2rem;
    }

    .bug-description-section p {
      color: var(--text-secondary);
      line-height: 1.8;
      font-size: 1.05rem;
    }

    .bug-info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
      padding-bottom: 2rem;
      border-bottom: 1px solid var(--border-color);
    }

    .info-item {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .info-label {
      font-size: 0.85rem;
      color: var(--text-tertiary);
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .info-value {
      color: var(--text-primary);
      font-size: 1rem;
      font-weight: 500;
    }

    .bug-tags-section {
      margin-bottom: 2rem;
      padding-bottom: 2rem;
      border-bottom: 1px solid var(--border-color);
    }

    .bug-tags-section h3 {
      color: var(--text-primary);
      margin-bottom: 1rem;
      font-size: 1.2rem;
    }

    .tags-list {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
    }

    .tag {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 0.5rem 1rem;
      border-radius: 8px;
      font-size: 0.9rem;
      font-weight: 500;
    }

    .status-change-section {
      margin-bottom: 2rem;
      padding-bottom: 2rem;
      border-bottom: 1px solid var(--border-color);
    }

    .status-change-section h3 {
      color: var(--text-primary);
      margin-bottom: 1rem;
      font-size: 1.2rem;
    }

    .status-buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
    }

    .status-btn {
      padding: 0.75rem 1.5rem;
      border: 2px solid transparent;
      border-radius: 10px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      background: var(--bg-secondary);
      color: var(--text-primary);
    }

    .status-btn:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-md);
    }

    .status-btn.active {
      border-color: currentColor;
      transform: scale(1.05);
    }

    .status-btn.status-open.active {
      background: rgba(59, 130, 246, 0.15);
      color: #3b82f6;
    }

    .status-btn.status-work-in-progress.active {
      background: rgba(245, 158, 11, 0.15);
      color: #f59e0b;
    }

    .status-btn.status-hold.active {
      background: rgba(139, 92, 246, 0.15);
      color: #8b5cf6;
    }

    .status-btn.status-rejected.active {
      background: rgba(239, 68, 68, 0.15);
      color: #ef4444;
    }

    .status-btn.status-closed.active {
      background: rgba(16, 185, 129, 0.15);
      color: #10b981;
    }

    .activity-timeline h3 {
      color: var(--text-primary);
      margin-bottom: 1.5rem;
      font-size: 1.2rem;
    }

    .timeline {
      position: relative;
      padding-left: 2rem;
    }

    .timeline::before {
      content: '';
      position: absolute;
      left: 8px;
      top: 8px;
      bottom: 8px;
      width: 2px;
      background: var(--border-color);
    }

    .timeline-item {
      position: relative;
      margin-bottom: 1.5rem;
      display: flex;
      gap: 1rem;
    }

    .timeline-dot {
      position: absolute;
      left: -1.5rem;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      border: 3px solid var(--card-bg);
      z-index: 1;
    }

    .timeline-dot.created {
      background: #3b82f6;
    }

    .timeline-dot.updated {
      background: #f59e0b;
    }

    .timeline-dot.closed {
      background: #10b981;
    }

    .timeline-content strong {
      color: var(--text-primary);
      display: block;
      margin-bottom: 0.25rem;
    }

    .timeline-content p {
      color: var(--text-secondary);
      font-size: 0.9rem;
      margin: 0;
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
    }

    .warning {
      color: #ef4444;
      font-weight: 600;
      margin-bottom: 1.5rem;
    }

    .modal-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
    }

    .btn-secondary, .btn-danger, .btn-primary {
      padding: 0.75rem 1.5rem;
      border-radius: 10px;
      font-weight: 600;
      cursor: pointer;
      border: none;
      transition: all 0.3s ease;
    }

    .btn-secondary {
      background: var(--bg-secondary);
      color: var(--text-primary);
    }

    .btn-danger {
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
      color: white;
    }

    .btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .btn-secondary:hover, .btn-danger:hover, .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-md);
    }

    .not-found {
      text-align: center;
      padding: 4rem 2rem;
      max-width: 600px;
      margin: 0 auto;
    }

    .not-found-icon {
      font-size: 5rem;
      margin-bottom: 1rem;
    }

    .not-found h2 {
      color: var(--text-primary);
      margin-bottom: 1rem;
    }

    .not-found p {
      color: var(--text-secondary);
      margin-bottom: 2rem;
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
      .detail-container {
        padding: 1rem;
      }

      .detail-header {
        flex-direction: column;
        gap: 1rem;
        align-items: stretch;
      }

      .header-actions {
        justify-content: space-between;
      }

      .bug-detail-card {
        padding: 1.5rem;
      }

      .bug-title-section {
        flex-direction: column;
        align-items: flex-start;
      }

      .bug-title-section h1 {
        font-size: 1.5rem;
      }

      .status-buttons {
        flex-direction: column;
      }

      .status-btn {
        width: 100%;
      }
    }
  `]
})
export class BugDetailComponent implements OnInit {
  bug: Bug | undefined;
  loading = true;
  showDeleteModal = false;
  statuses: BugStatus[] = ['Open', 'Work In Progress', 'Hold', 'Rejected', 'Closed'];

  constructor(
    private bugService: BugService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadBug(parseInt(id, 10));
    }
  }

  loadBug(id: number): void {
    this.bug = this.bugService.getBugById(id);
    this.loading = false;
  }

  updateStatus(status: BugStatus): void {
    if (this.bug) {
      this.bugService.updateBugStatus(this.bug.id, status);
      this.loadBug(this.bug.id);
    }
  }

  confirmDelete(): void {
    this.showDeleteModal = true;
  }

  cancelDelete(): void {
    this.showDeleteModal = false;
  }

  deleteBug(): void {
    if (this.bug) {
      this.bugService.deleteBug(this.bug.id);
      this.router.navigate(['/bugs']);
    }
  }

  getStatusClass(status: string): string {
    return 'status-' + status.toLowerCase().replace(/\s+/g, '-');
  }

  getPriorityClass(priority: string): string {
    return 'priority-' + priority.toLowerCase();
  }
}
