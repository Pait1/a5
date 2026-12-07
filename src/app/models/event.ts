export interface LifeEvent {
  id: string;
  title: string;
  emoji: string;
  money: number;
  happiness: number;
  requires?: 'car' | 'transit';
}
