import { AfterViewInit, Component, ElementRef, OnDestroy, effect, input, viewChild } from '@angular/core';
import { Chart, ChartConfiguration, registerables } from 'chart.js';

Chart.register(...registerables);
Chart.defaults.font.family = 'Inter, Arial, sans-serif';
Chart.defaults.color = '#1E293B';

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

// generic canvas; decorative, table = a11y source
@Component({
  selector: 'app-chart',
  template: `<div class="chart-box" [style.height.px]="height()"><canvas #c aria-hidden="true"></canvas></div>`,
})
export class ChartView implements AfterViewInit, OnDestroy {
  readonly config = input.required<ChartConfiguration>();
  readonly height = input(240);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('c');
  private chart?: Chart;

  constructor() {
    effect(() => {
      const cfg = this.config();
      if (!this.chart) return;
      this.chart.data = cfg.data;
      this.chart.options = this.opts(cfg);
      this.chart.update();
    });
  }

  ngAfterViewInit() {
    const cfg = this.config();
    this.chart = new Chart(this.canvas().nativeElement, { ...cfg, options: this.opts(cfg) });
  }

  ngOnDestroy() {
    this.chart?.destroy();
  }

  private opts(cfg: ChartConfiguration) {
    return {
      responsive: true,
      maintainAspectRatio: false,
      animation: reducedMotion() ? (false as const) : undefined,
      ...(cfg.options ?? {}),
    } as any;
  }
}
