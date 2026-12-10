
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  AdminService,
  AdminComment
} from '../../core/services/admin.service';

@Component({
  selector: 'app-admin-comments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-comments.component.html',
  styleUrl: './admin-comments.component.scss'
})
export class AdminCommentsComponent implements OnInit {

  comments: AdminComment[] = [];

  loading = false;
  actionLoading = false;

  searchTerm = '';
  selectedStatus = '';

  currentPage = 1;
  limit = 10;
  totalComments = 0;
  totalPages = 0;

  errorMessage = '';
  successMessage = '';

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.loadComments();
  }

  loadComments(): void {
    this.loading = true;
    this.errorMessage = '';

    this.adminService.getAllComments(
      this.currentPage,
      this.limit,
      this.searchTerm,
      this.selectedStatus
    ).subscribe({
      next: (response) => {
        this.comments = response.comments || [];
        this.totalComments = response.pagination?.total || 0;
        this.totalPages = response.pagination?.totalPages || 0;
        this.currentPage = response.pagination?.page || 1;
        this.loading = false;
      },
      error: (error) => {
        console.error('Unable to load comments:', error);
        this.errorMessage =
          error.error?.message || 'Unable to load comments. Please try again.';
        this.loading = false;
      }
    });
  }

  searchComments(): void {
    this.currentPage = 1;
    this.loadComments();
  }

  filterComments(status: string): void {
    this.selectedStatus = status;
    this.currentPage = 1;
    this.loadComments();
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.currentPage) {
      return;
    }

    this.currentPage = page;
    this.loadComments();
  }

  moderateComment(comment: AdminComment): void {
    const nextHiddenState = !comment.isHidden;
    const action = nextHiddenState ? 'hide' : 'restore';

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this comment?`
    );

    if (!confirmed) {
      return;
    }

    this.actionLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.adminService.moderateComment(
      comment._id,
      nextHiddenState
    ).subscribe({
      next: (response) => {
        this.successMessage =
          response.message || `Comment ${action}d successfully.`;

        this.actionLoading = false;
        this.loadComments();
      },
      error: (error) => {
        console.error('Comment moderation error:', error);

        this.errorMessage =
          error.error?.message || 'Unable to update comment status.';

        this.actionLoading = false;
      }
    });
  }

  deleteComment(comment: AdminComment): void {
    const confirmed = window.confirm(
      'Are you sure you want to permanently delete this comment? This action cannot be undone.'
    );

    if (!confirmed) {
      return;
    }

    this.actionLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.adminService.deleteComment(comment._id).subscribe({
      next: (response) => {
        this.successMessage =
          response.message || 'Comment deleted successfully.';

        this.actionLoading = false;

        // Avoid staying on an empty final page.
        if (this.comments.length === 1 && this.currentPage > 1) {
          this.currentPage--;
        }

        this.loadComments();
      },
      error: (error) => {
        console.error('Delete comment error:', error);

        this.errorMessage =
          error.error?.message || 'Unable to delete comment.';

        this.actionLoading = false;
      }
    });
  }

  get visibleCount(): number {
    return this.comments.filter(comment => !comment.isHidden).length;
  }

  get hiddenCount(): number {
    return this.comments.filter(comment => comment.isHidden).length;
  }

  get pageNumbers(): number[] {
    return Array.from(
      { length: this.totalPages },
      (_, index) => index + 1
    );
  }

  getCommentType(comment: AdminComment): string {
    return comment.parentComment ? 'Reply' : 'Comment';
  }

  getAuthorName(comment: AdminComment): string {
    return comment.userId?.name || 'Unknown User';
  }

  getRecipeName(comment: AdminComment): string {
    return comment.recipeId?.name || 'Deleted Recipe';
  }
}
