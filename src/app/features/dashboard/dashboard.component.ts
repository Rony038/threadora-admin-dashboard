import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ReportService } from '../../core/services/report.service';
import { DailySalesPoint, LowStockItem, SalesSummary, TopProduct } from '../../core/models/report.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  readonly loading = signal(true);
  readonly summary = signal<SalesSummary | null>(null);
  readonly dailySales = signal<DailySalesPoint[]>([]);
  readonly topProducts = signal<TopProduct[]>([]);
  readonly lowStock = signal<LowStockItem[]>([]);

  // date range - defaults to the last 30 days, same as the backend's own default
  from = this.isoDaysAgo(30);
  to = this.isoDaysAgo(0);

  // bar chart geometry, recomputed whenever dailySales changes
  readonly chartBars = computed(() => {
    const points = this.dailySales();
    if (points.length === 0) return [];

    const maxRevenue = Math.max(...points.map((p) => p.revenue), 1);
    const chartHeight = 160;

    return points.map((p) => ({
      date: p.date,
      revenue: p.revenue,
      heightPx: Math.max(4, (p.revenue / maxRevenue) * chartHeight),
      label: this.shortDate(p.date),
    }));
  });

  constructor(private reportService: ReportService) {}

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.loading.set(true);

    forkJoin({
      summary: this.reportService.getSummary(this.from, this.to),
      daily: this.reportService.getDailySales(this.from, this.to),
      top: this.reportService.getTopProducts(this.from, this.to, 5),
      lowStock: this.reportService.getLowStock(),
    }).subscribe({
      next: ({ summary, daily, top, lowStock }) => {
        this.summary.set(summary);
        this.dailySales.set(daily);
        this.topProducts.set(top);
        this.lowStock.set(lowStock);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  applyDateRange(): void {
    this.loadAll();
  }

  private isoDaysAgo(days: number): string {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d.toISOString().slice(0, 10);
  }

  private shortDate(iso: string): string {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
}
