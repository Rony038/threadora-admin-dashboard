import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DailySalesPoint, LowStockItem, SalesSummary, TopProduct } from '../models/report.model';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private readonly base = `${environment.apiUrl}/admin/reports`;

  constructor(private http: HttpClient) {}

  getSummary(from?: string, to?: string): Observable<SalesSummary> {
    return this.http.get<SalesSummary>(`${this.base}/summary`, { params: this.dateParams(from, to) });
  }

  getDailySales(from?: string, to?: string): Observable<DailySalesPoint[]> {
    return this.http.get<DailySalesPoint[]>(`${this.base}/daily-sales`, {
      params: this.dateParams(from, to),
    });
  }

  getTopProducts(from?: string, to?: string, limit = 5): Observable<TopProduct[]> {
    return this.http.get<TopProduct[]>(`${this.base}/top-products`, {
      params: this.dateParams(from, to).set('limit', limit),
    });
  }

  getLowStock(): Observable<LowStockItem[]> {
    return this.http.get<LowStockItem[]>(`${this.base}/low-stock`);
  }

  private dateParams(from?: string, to?: string): HttpParams {
    let params = new HttpParams();
    if (from) params = params.set('from', from);
    if (to) params = params.set('to', to);
    return params;
  }
}
