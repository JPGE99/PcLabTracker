import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { firstValueFrom, timeout } from 'rxjs';

interface ServiceHealth {
  status: 'ok';
  database: 'ready';
  schemaVersion: number;
}

type ConnectionStatus =
  | { kind: 'loading' }
  | { kind: 'ready'; schemaVersion: number }
  | { kind: 'unavailable' };

@Component({
  selector: 'plt-root',
  templateUrl: './app.component.html',
})
export class AppComponent implements OnInit {
  private readonly http = inject(HttpClient);
  protected readonly connection = signal<ConnectionStatus>({ kind: 'loading' });

  ngOnInit(): void {
    void this.checkConnection();
  }

  protected async checkConnection(): Promise<void> {
    this.connection.set({ kind: 'loading' });
    try {
      const health = await firstValueFrom(
        this.http.get<ServiceHealth>('/api/v1/health').pipe(timeout(5000)),
      );
      if (health.status === 'ok' && health.database === 'ready' && Number.isInteger(health.schemaVersion)) {
        this.connection.set({ kind: 'ready', schemaVersion: health.schemaVersion });
      } else {
        this.connection.set({ kind: 'unavailable' });
      }
    } catch {
      this.connection.set({ kind: 'unavailable' });
    }
  }
}
