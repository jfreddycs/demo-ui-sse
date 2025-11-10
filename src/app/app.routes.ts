import { Routes } from '@angular/router';
import { ItemListComponent } from './components/item-list.component';

export const routes: Routes = [
   { path: '', component: ItemListComponent },
  { path: '**', redirectTo: '' }
];
