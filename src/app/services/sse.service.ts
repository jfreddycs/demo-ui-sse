import { Injectable, NgZone } from '@angular/core';
import { Observable } from 'rxjs';
import { Item } from '../models/item.model';

@Injectable({
  providedIn: 'root'
})
export class SseService {

  constructor(private zone: NgZone) {}

  getServerSentEvent(url: string): Observable<Item> {
    return new Observable<Item>(observer => {
      const eventSource = new EventSource(url);

      eventSource.addEventListener('item-updated', (event: MessageEvent) => {
        this.zone.run(() => {
          try {
            const item: Item = JSON.parse(event.data);
            observer.next(item);
          } catch (error) {
            console.error('Error parsing SSE data:', error);
            observer.error('Error parsing SSE data: ' + error);
          }
        });
      });

      eventSource.onerror = (error) => {
        this.zone.run(() => {
          console.error('SSE error:', error);
          observer.error(error);
        });
      };

      return () => {
        eventSource.close();
      };
    });
  }
}
