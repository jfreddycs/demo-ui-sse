import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
//import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { Item } from '../models/item.model';
import { ItemService } from '../services/item.service';
import { SseService } from '../services/sse.service';

@Component({
  selector: 'app-item-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './item-list.component.html',
  styleUrls: ['./item-list.component.css']
})
export class ItemListComponent implements OnInit, OnDestroy {

  items: Item[] = [];
  private sseSubscription!: Subscription;
  newItemDescription: string = '';
  isLoading: boolean = true;
  error: string | null = null;

  constructor(
    private itemService: ItemService,
    private sseService: SseService
  ) {}

  ngOnInit(): void {
    this.loadItems();
    this.subscribeToUpdates();
  }

  ngOnDestroy(): void {
    if (this.sseSubscription) {
      this.sseSubscription.unsubscribe();
    }
  }

  private loadItems(): void {
    this.isLoading = true;
    this.error = null;

    this.itemService.getAllItems().subscribe({
      next: (items) => {
        this.items = items;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading items:', error);
        this.error = 'Failed to load items. Please check if the backend server is running.';
        this.isLoading = false;
      }
    });
  }

  private subscribeToUpdates(): void {
    this.sseSubscription = this.sseService
      .getServerSentEvent('http://localhost:8080/api/stream')
      .subscribe({
        next: (updatedItem: Item) => {
          const index = this.items.findIndex(item => item.id === updatedItem.id);
          if (index !== -1) {
            // Update the existing item
            this.items[index] = updatedItem;
          } else {
            // Add new item if it doesn't exist (in case another user added it)
            this.items.push(updatedItem);
          }
        },
        error: (error) => {
          console.error('SSE connection error:', error);
          // You could implement reconnection logic here
        }
      });
  }

  sendUpdate(item: Item): void {
    if (item.status === 'ENABLED') {
      this.itemService.updateItemStatus(item.id, 'DISABLED').subscribe({
        error: (error) => {
          console.error('Error updating item:', error);
          this.error = 'Failed to update item. Please try again.';
        }
      });
    }
  }

  addItem(): void {
    if (this.newItemDescription.trim()) {
      const newItem: Omit<Item, 'id'> = {
        description: this.newItemDescription.trim(),
        status: 'ENABLED'
      };

      this.itemService.createItem(newItem).subscribe({
        next: (createdItem) => {
          this.items.push(createdItem);
          this.newItemDescription = '';
          this.error = null;
        },
        error: (error) => {
          console.error('Error creating item:', error);
          this.error = 'Failed to create item. Please try again.';
        }
      });
    }
  }

  retry(): void {
    this.error = null;
    this.loadItems();
  }

  trackByItemId(index: number, item: Item): number {
    return item.id;
  }
}
