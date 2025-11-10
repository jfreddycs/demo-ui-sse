import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ItemListComponent } from './components/item-list.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ItemListComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'Real-Time SSE Demo';
}
