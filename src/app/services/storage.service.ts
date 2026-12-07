import { Injectable } from '@angular/core';
import { db } from '../db';
import { Life } from '../models/life';

@Injectable({ providedIn: 'root' })
export class StorageService {
  create(life: Life): Promise<number> {
    const { id, ...rest } = life;
    return db.lives.add(structuredClone(rest) as Life);
  }

  getAll(): Promise<Life[]> {
    return db.lives.orderBy('updatedAt').reverse().toArray();
  }

  get(id: number): Promise<Life | undefined> {
    return db.lives.get(id);
  }

  async update(life: Life): Promise<void> {
    if (life.id == null) throw new Error('missing id');
    await db.lives.put(structuredClone({ ...life, updatedAt: Date.now() }));
  }

  delete(id: number): Promise<void> {
    return db.lives.delete(id);
  }
}
