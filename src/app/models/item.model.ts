// src/app/models/item.model.ts
export interface Item {
  id: number;
  description: string;
  status: 'ENABLED' | 'DISABLED';
}
