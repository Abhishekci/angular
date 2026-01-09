import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { BugService } from '../../services/bug.service';
import { BugStats } from '../../models/bug.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="dashboard-container">
      <div class="dashboard-header">
        <h1>Bug Management Dashboard</h1>
        <p class="subtitle">Track and manage all your bugs in one place</p>
      </div>

      <!-- Connection Pool Status -->
      <div class="connection-pool">
        <div class="pool-icon">🔌</div>
        <div class="pool-info">
          <span class="pool-label">Connection Pool:</span>
          <span class="pool-status">{{ poolStatus.active }} / {{ poolStatus.max }} active</span>
        </div>
        <div class="pool-bar">
          <div class="pool-fill" [style.width.%]="(poolStatus.active / poolStatus.max) * 100"></div>
        </div>
      </div>

      <!-- Statistics Cards -->
      <div class="stats-grid">
        <div class="stat-card open" (click)="navigateToList('Open')">
          <div class="stat-icon">🐛</div>
          <div class="stat-content">
            <h3>{{ stats.open }}</h3>
            <p>Open</p>
          </div>
          <div class="stat-trend">New issues</div>
        </div>

        <div class="stat-card wip" (click)="navigateToList('Work In Progress')">
          <div class="stat-icon">⚙️</div>
          <div class="stat-content">
            <h3>{{ stats.workInProgress }}</h3>
            <p>In Progress</p>
          </div>
          <div class="stat-trend">Being fixed</div>
        </div>

        <div class="stat-card hold" (click)="navigateToList('Hold')">
          <div class="stat-icon">⏸️</div>
          <div class="stat-content">
            <h3>{{ stats.hold }}</h3>
            <p>On Hold</p>
          </div>
          <div class="stat-trend">Paused</div>
        </div>

        <div class="stat-card rejected" (click)="navigateToList('Rejected')">
          <div class="stat-icon">❌</div>
          <div class="stat-content">
            <h3>{{ stats.rejected }}</h3>
            <p>Rejected</p>
          </div>
          <div class="stat-trend">Won't fix</div>
        </div>

        <div class="stat-card closed" (click)="navigateToList('Closed')">
          <div class="stat-icon">✅</div>
          <div class="stat-content">
            <h3>{{ stats.closed }}</h3>
            <p>Closed</p>
          </div>
          <div class="stat-trend">Resolved</div>
        </div>

        <div class="stat-card total">
          <div class="stat-icon">📊</div>
          <div class="stat-content">
            <h3>{{ stats.total }}</h3>
            <p>Total Bugs</p>
          </div>
          <div class="stat-trend">All time</div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="quick-actions">
        <h2>Quick Actions</h2>
        <div class="action-buttons">
          <button class="action-btn primary" routerLink="/bug/new">
            <span class="btn-icon">➕</span>
            Create New Bug
          </button>
          <button class="action-btn secondary" routerLink="/bugs">
            <span class="btn-icon">📋</span>
            View All Bugs
          </button>
        </div>
      </div>

      <!-- Recent Activity -->
      <div class="recent-activity">
        <h2>Recent Bugs</h2>
        <div class="activity-list">
          <div *ngFor="let bug of recentBugs" class="activity-item" (click)="navigateToBug(bug.id)">
            <div class="activity-status" [ngClass]="getStatusClass(bug.status)">
              {{ bug.status }}
            </div>
            <div class="activity-content">
              <h4>{{ bug.title }}</h4>
              <p>{{ bug.description | slice:0:80 }}{{ bug.description.length > 80 ? '...' : '' }}</p>
              <div class="activity-meta">
                <span class="priority" [ngClass]="getPriorityClass(bug.priority)">
                  {{ bug.priority }}
                </span>
                <span class="assignee">👤 {{ bug.assignee }}</span>
                <span class="date">{{ bug.updatedDate | date:'short' }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 2rem;
      max-width: 1400px;
      margin: 0 auto;
      animation: fadeIn 0.5s ease-in;
    }

    .dashboard-header {
      text-align: center;
      margin-bottom: 2rem;
    }

    .dashboard-header h1 {
      font-size: 2.5rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      margin-bottom: 0.5rem;
    }

    .subtitle {
      color: var(--text-secondary);
      font-size: 1.1rem;
    }

    .connection-pool {
      background: var(--card-bg);
      border-radius: 12px;
      padding: 1rem 1.5rem;
      margin-bottom: 2rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      box-shadow: var(--shadow-sm);
    }

    .pool-icon {
      font-size: 1.5rem;
    }

    .pool-info {
      flex: 1;
      display: flex;
      gap: 0.5rem;
      align-items: center;
    }

    .pool-label {
      font-weight: 600;
      color: var(--text-primary);
    }

    .pool-status {
      color: var(--text-secondary);
      font-size: 0.9rem;
    }

    .pool-bar {
      width: 200px;
      height: 8px;
      background: var(--bg-secondary);
      border-radius: 4px;
      overflow: hidden;
    }

    .pool-fill {
      height: 100%;
      background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
      transition: width 0.3s ease;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-bottom: 3rem;
    }

    .stat-card {
      background: var(--card-bg);
      border-radius: 16px;
      padding: 1.5rem;
      box-shadow: var(--shadow-md);
      cursor: pointer;
      transition: all 0.3s ease;
      position: relative;
      overflow: hidden;
    }

    .stat-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 4px;
      background: linear-gradient(90deg, var(--status-color) 0%, transparent 100%);
    }

    .stat-card.open { --status-color: #3b82f6; }
    .stat-card.wip { --status-color: #f59e0b; }
    .stat-card.hold { --status-color: #8b5cf6; }
    .stat-card.rejected { --status-color: #ef4444; }
    .stat-card.closed { --status-color: #10b981; }
    .stat-card.total { --status-color: #6366f1; }

    .stat-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--shadow-lg);
    }

    .stat-icon {
      font-size: 2.5rem;
      margin-bottom: 1rem;
    }

    .stat-content h3 {
      font-size: 2.5rem;
      font-weight: 700;
      margin: 0;
      color: var(--text-primary);
    }

    .stat-content p {
      font-size: 1rem;
      color: var(--text-secondary);
      margin: 0.25rem 0 0 0;
    }

    .stat-trend {
      font-size: 0.85rem;
      color: var(--text-tertiary);
      margin-top: 0.5rem;
    }

    .quick-actions {
      margin-bottom: 3rem;
    }

    .quick-actions h2 {
      font-size: 1.5rem;
      margin-bottom: 1rem;
      color: var(--text-primary);
    }

    .action-buttons {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .action-btn {
      padding: 1rem 2rem;
      border-radius: 12px;
      border: none;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      transition: all 0.3s ease;
    }

    .action-btn.primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .action-btn.secondary {
      background: var(--card-bg);
      color: var(--text-primary);
      border: 2px solid var(--border-color);
    }

    .action-btn:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-lg);
    }

    .btn-icon {
      font-size: 1.2rem;
    }

    .recent-activity h2 {
      font-size: 1.5rem;
      margin-bottom: 1rem;
      color: var(--text-primary);
    }

    .activity-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .activity-item {
      background: var(--card-bg);
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: var(--shadow-sm);
      cursor: pointer;
      transition: all 0.3s ease;
      display: flex;
      gap: 1rem;
    }

    .activity-item:hover {
      box-shadow: var(--shadow-md);
      transform: translateX(4px);
    }

    .activity-status {
      padding: 0.5rem 1rem;
      border-radius: 8px;
      font-size: 0.85rem;
      font-weight: 600;
      white-space: nowrap;
      height: fit-content;
    }

    .activity-status.status-open {
      background: rgba(59, 130, 246, 0.1);
      color: #3b82f6;
    }

    .activity-status.status-wip {
      background: rgba(245, 158, 11, 0.1);
      color: #f59e0b;
    }

    .activity-status.status-hold {
      background: rgba(139, 92, 246, 0.1);
      color: #8b5cf6;
    }

    .activity-status.status-rejected {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
    }

    .activity-status.status-closed {
      background: rgba(16, 185, 129, 0.1);
      color: #10b981;
    }

    .activity-content {
      flex: 1;
    }

    .activity-content h4 {
      margin: 0 0 0.5rem 0;
      color: var(--text-primary);
      font-size: 1.1rem;
    }

    .activity-content p {
      margin: 0 0 0.75rem 0;
      color: var(--text-secondary);
      font-size: 0.95rem;
      line-height: 1.5;
    }

    .activity-meta {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
      font-size: 0.85rem;
    }

    .priority {
      padding: 0.25rem 0.75rem;
      border-radius: 6px;
      font-weight: 600;
    }

    .priority.priority-low {
      background: rgba(16, 185, 129, 0.1);
      color: #10b981;
    }

    .priority.priority-medium {
      background: rgba(245, 158, 11, 0.1);
      color: #f59e0b;
    }

    .priority.priority-high {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
    }

    .priority.priority-critical {
      background: rgba(220, 38, 38, 0.2);
      color: #dc2626;
    }

    .assignee, .date {
      color: var(--text-tertiary);
    }

    @keyframes fadeIn {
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
      .dashboard-container {
        padding: 1rem;
      }

      .dashboard-header h1 {
        font-size: 2rem;
      }

      .stats-grid {
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 1rem;
      }

      .activity-item {
        flex-direction: column;
      }

      .pool-bar {
        width: 100px;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  stats: BugStats = {
    open: 0,
    workInProgress: 0,
    hold: 0,
    rejected: 0,
    closed: 0,
    total: 0
  };
  
  recentBugs: any[] = [];
  poolStatus = { active: 0, max: 10 };

  constructor(
    private bugService: BugService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadStats();
    this.loadRecentBugs();
    this.loadPoolStatus();
  }

  loadStats(): void {
    this.stats = this.bugService.getStats();
  }

  loadRecentBugs(): void {
    this.bugService.getBugs().subscribe(bugs => {
      this.recentBugs = bugs
        .sort((a, b) => new Date(b.updatedDate).getTime() - new Date(a.updatedDate).getTime())
        .slice(0, 5);
    });
  }

  loadPoolStatus(): void {
    this.bugService.getConnectionPoolStatus().subscribe(status => {
      this.poolStatus = status;
    });
  }

  navigateToList(status?: string): void {
    if (status) {
      this.router.navigate(['/bugs'], { queryParams: { status } });
    } else {
      this.router.navigate(['/bugs']);
    }
  }

  navigateToBug(id: number): void {
    this.router.navigate(['/bug', id]);
  }

  getStatusClass(status: string): string {
    return 'status-' + status.toLowerCase().replace(/\s+/g, '-');
  }

  getPriorityClass(priority: string): string {
    return 'priority-' + priority.toLowerCase();
  }
}
