import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-creator-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './creator-dashboard.component.html',
  styleUrl: './creator-dashboard.component.scss'
})
export class CreatorDashboardComponent {

}
