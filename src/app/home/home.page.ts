import { Component, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import {
  IonContent,
  IonHeader,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonList,
  IonNote,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
  SearchbarCustomEvent,
} from '@ionic/angular';
import { debounceTime, distinctUntilChanged, map, startWith, Subject, switchMap } from 'rxjs';

import { PackageCardComponent } from '../components/package-card/package-card.component';
import type { PackagePriority, PackageStatusChange, WarehousePackage } from '../models/package.model';
import { PackageService } from '../services/package.service';

type PriorityFilter = PackagePriority | 'ALL';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonSearchbar,
    IonSelect,
    IonSelectOption,
    IonList,
    IonItem,
    IonItemSliding,
    IonItemOptions,
    IonItemOption,
    IonNote,
    PackageCardComponent,
  ],
})
export class HomePage {
  private readonly packageService = inject(PackageService);

  readonly stats = this.packageService.stats;
  readonly priorityFilter = signal<PriorityFilter>('ALL');

  // --- Filtrado de búsqueda propuesto por la IA (Tarea 5, versión original) ---
  private searchTerm$ = new Subject<string>();

  private packages$ = toObservable(this.packageService.packages);

  private filteredByTerm$ = this.searchTerm$.pipe(
    startWith(''),
    map((term) => term.trim()),
    debounceTime(300),
    distinctUntilChanged(),
    switchMap((term) =>
      this.packages$.pipe(
        map((list) => list.filter((p) => p.trackingCode.toLowerCase().includes(term.toLowerCase()))),
      ),
    ),
  );

  private byTerm = toSignal(this.filteredByTerm$, { initialValue: [] as WarehousePackage[] });

  visiblePackages(): WarehousePackage[] {
    const prio = this.priorityFilter();
    return this.byTerm().filter((p) => prio === 'ALL' || p.priority === prio);
  }

  onSearch(event: Event) {
    const value = (event as SearchbarCustomEvent).detail.value ?? '';
    this.searchTerm$.next(value);
  }

  onPriorityChange(value: PriorityFilter): void {
    this.priorityFilter.set(value);
  }

  onStatusChange(change: PackageStatusChange, sliding?: IonItemSliding): void {
    this.packageService.updateStatus(change.id, change.newStatus);
    void sliding?.close();
  }
}
