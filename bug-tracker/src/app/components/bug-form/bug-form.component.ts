import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { BugService } from '../../services/bug.service';
import { Bug, BugStatus, BugPriority } from '../../models/bug.model';

@Component({
  selector: 'app-bug-form',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, FormsModule],
  template: `
    <div class="form-container">
      <div class="form-header">
        <h1>{{ isEditMode ? 'Edit Bug' : 'Create New Bug' }}</h1>
        <button class="btn-back" routerLink="/bugs">← Back to List</button>
      </div>

      <form [formGroup]="bugForm" (ngSubmit)="onSubmit()" class="bug-form">
        <div class="form-grid">
          <!-- Title -->
          <div class="form-group full-width">
            <label for="title">Title <span class="required">*</span></label>
            <input 
              id="title"
              type="text" 
              formControlName="title"
              placeholder="Enter bug title"
              [class.error]="bugForm.get('title')?.invalid && bugForm.get('title')?.touched"
            />
            <div class="error-message" *ngIf="bugForm.get('title')?.invalid && bugForm.get('title')?.touched">
              Title is required
            </div>
          </div>

          <!-- Description -->
          <div class="form-group full-width">
            <label for="description">Description <span class="required">*</span></label>
            <textarea 
              id="description"
              formControlName="description"
              placeholder="Describe the bug in detail..."
              rows="5"
              [class.error]="bugForm.get('description')?.invalid && bugForm.get('description')?.touched"
            ></textarea>
            <div class="error-message" *ngIf="bugForm.get('description')?.invalid && bugForm.get('description')?.touched">
              Description is required
            </div>
          </div>

          <!-- Status -->
          <div class="form-group">
            <label for="status">Status <span class="required">*</span></label>
            <select id="status" formControlName="status">
              <option value="Open">Open</option>
              <option value="Work In Progress">Work In Progress</option>
              <option value="Hold">Hold</option>
              <option value="Rejected">Rejected</option>
              <option value="Closed">Closed</option>
            </select>
          </div>

          <!-- Priority -->
          <div class="form-group">
            <label for="priority">Priority <span class="required">*</span></label>
            <select id="priority" formControlName="priority">
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
          </div>

          <!-- Assignee -->
          <div class="form-group full-width">
            <label for="assignee">Assignee <span class="required">*</span></label>
            <input 
              id="assignee"
              type="text" 
              formControlName="assignee"
              placeholder="Enter assignee name"
              [class.error]="bugForm.get('assignee')?.invalid && bugForm.get('assignee')?.touched"
            />
            <div class="error-message" *ngIf="bugForm.get('assignee')?.invalid && bugForm.get('assignee')?.touched">
              Assignee is required
            </div>
          </div>

          <!-- Tags -->
          <div class="form-group full-width">
            <label for="tags">Tags</label>
            <div class="tags-input-container">
              <input 
                id="tags"
                type="text" 
                [(ngModel)]="tagInput"
                [ngModelOptions]="{standalone: true}"
                placeholder="Type a tag and press Enter"
                (keydown.enter)="addTag($event)"
              />
              <button type="button" class="add-tag-btn" (click)="addTagFromButton()">Add Tag</button>
            </div>
            <div class="tags-list">
              <span *ngFor="let tag of tags; let i = index" class="tag">
                {{ tag }}
                <button type="button" class="remove-tag" (click)="removeTag(i)">×</button>
              </span>
            </div>
          </div>
        </div>

        <!-- Form Actions -->
        <div class="form-actions">
          <button type="button" class="btn-secondary" routerLink="/bugs">Cancel</button>
          <button type="submit" class="btn-primary" [disabled]="bugForm.invalid">
            {{ isEditMode ? 'Update Bug' : 'Create Bug' }}
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .form-container {
      padding: 2rem;
      max-width: 900px;
      margin: 0 auto;
      animation: fadeIn 0.5s ease-in;
    }

    .form-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }

    .form-header h1 {
      font-size: 2rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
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

    .bug-form {
      background: var(--card-bg);
      padding: 2rem;
      border-radius: 16px;
      box-shadow: var(--shadow-lg);
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .form-group.full-width {
      grid-column: 1 / -1;
    }

    label {
      font-weight: 600;
      color: var(--text-primary);
      font-size: 0.95rem;
    }

    .required {
      color: #ef4444;
    }

    input, textarea, select {
      padding: 0.75rem 1rem;
      border: 2px solid var(--border-color);
      border-radius: 10px;
      font-size: 1rem;
      background: var(--bg-primary);
      color: var(--text-primary);
      transition: all 0.3s ease;
      font-family: inherit;
    }

    input:focus, textarea:focus, select:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }

    input.error, textarea.error {
      border-color: #ef4444;
    }

    .error-message {
      color: #ef4444;
      font-size: 0.85rem;
      margin-top: -0.25rem;
    }

    textarea {
      resize: vertical;
      min-height: 120px;
    }

    .tags-input-container {
      display: flex;
      gap: 0.5rem;
    }

    .tags-input-container input {
      flex: 1;
    }

    .add-tag-btn {
      background: var(--bg-secondary);
      color: var(--text-primary);
      border: none;
      padding: 0.75rem 1.5rem;
      border-radius: 10px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      white-space: nowrap;
    }

    .add-tag-btn:hover {
      background: #667eea;
      color: white;
    }

    .tags-list {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-top: 0.5rem;
    }

    .tag {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 0.5rem 1rem;
      border-radius: 8px;
      font-size: 0.9rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      animation: slideIn 0.3s ease-out;
    }

    .remove-tag {
      background: rgba(255, 255, 255, 0.2);
      border: none;
      color: white;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.2rem;
      line-height: 1;
      transition: all 0.2s ease;
    }

    .remove-tag:hover {
      background: rgba(255, 255, 255, 0.3);
      transform: scale(1.1);
    }

    .form-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
      padding-top: 1.5rem;
      border-top: 1px solid var(--border-color);
    }

    .btn-primary, .btn-secondary {
      padding: 0.75rem 2rem;
      border-radius: 10px;
      font-weight: 600;
      cursor: pointer;
      border: none;
      transition: all 0.3s ease;
      font-size: 1rem;
    }

    .btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .btn-primary:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn-primary:not(:disabled):hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-lg);
    }

    .btn-secondary {
      background: var(--bg-secondary);
      color: var(--text-primary);
    }

    .btn-secondary:hover {
      background: var(--border-color);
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

    @keyframes slideIn {
      from {
        opacity: 0;
        transform: scale(0.8);
      }
      to {
        opacity: 1;
        transform: scale(1);
      }
    }

    @media (max-width: 768px) {
      .form-container {
        padding: 1rem;
      }

      .form-header {
        flex-direction: column;
        gap: 1rem;
        align-items: stretch;
      }

      .form-grid {
        grid-template-columns: 1fr;
      }

      .form-actions {
        flex-direction: column-reverse;
      }

      .btn-primary, .btn-secondary {
        width: 100%;
      }
    }
  `]
})
export class BugFormComponent implements OnInit {
  bugForm: FormGroup;
  isEditMode = false;
  bugId: number | null = null;
  tags: string[] = [];
  tagInput = '';

  constructor(
    private fb: FormBuilder,
    private bugService: BugService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.bugForm = this.fb.group({
      title: ['', Validators.required],
      description: ['', Validators.required],
      status: ['Open', Validators.required],
      priority: ['Medium', Validators.required],
      assignee: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    
    if (id && id !== 'new') {
      this.isEditMode = true;
      this.bugId = parseInt(id, 10);
      this.loadBug(this.bugId);
    }
  }

  loadBug(id: number): void {
    const bug = this.bugService.getBugById(id);
    if (bug) {
      this.bugForm.patchValue({
        title: bug.title,
        description: bug.description,
        status: bug.status,
        priority: bug.priority,
        assignee: bug.assignee
      });
      this.tags = [...bug.tags];
    } else {
      this.router.navigate(['/bugs']);
    }
  }

  addTag(event: Event): void {
    event.preventDefault();
    this.addTagFromButton();
  }

  addTagFromButton(): void {
    const tag = this.tagInput.trim();
    if (tag && !this.tags.includes(tag)) {
      this.tags.push(tag);
      this.tagInput = '';
    }
  }

  removeTag(index: number): void {
    this.tags.splice(index, 1);
  }

  onSubmit(): void {
    if (this.bugForm.valid) {
      const bugData = {
        ...this.bugForm.value,
        tags: this.tags,
        createdDate: new Date(),
        updatedDate: new Date()
      };

      if (this.isEditMode && this.bugId !== null) {
        this.bugService.updateBug(this.bugId, bugData);
      } else {
        this.bugService.createBug(bugData);
      }

      this.router.navigate(['/bugs']);
    }
  }
}
