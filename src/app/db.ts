import Dexie, { Table } from 'dexie';
import { Life } from './models/life';

export class RealityCheckDB extends Dexie {
  lives!: Table<Life, number>;
  constructor() {
    super('RealityCheckDB');
    this.version(1).stores({ lives: '++id, name, cityId, updatedAt' });
  }
}

export const db = new RealityCheckDB();
