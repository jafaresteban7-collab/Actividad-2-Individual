import { Component, computed, inject, signal } from '@angular/core';
import type {
  SearchbarCustomEvent} from '@ionic/angular';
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
  IonToolbar
} from '@ionic/angular';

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

  /** Texto de búsqueda. Ionic ya aplica el debounce en el propio ion-searchbar. */
  readonly searchTerm = signal('');

  /**
   * Lista visible derivada del estado: se recalcula solo cuando cambia
   * la lista, el texto o el filtro, y no crea ninguna suscripción.
   */
  readonly visiblePackages = computed<readonly WarehousePackage[]>(() => {
    const term = this.searchTerm().trim().toUpperCase();
    const prio = this.priorityFilter();
    return this.packageService
      .packages()
      .filter((p) => (prio === 'ALL' || p.priority === prio) && p.trackingCode.includes(term));
  });

  onSearch(event: SearchbarCustomEvent): void {
    this.searchTerm.set(event.detail.value ?? '');
  }

  onPriorityChange(value: PriorityFilter): void {
    this.priorityFilter.set(value);
  }

  onStatusChange(change: PackageStatusChange, sliding?: IonItemSliding): void {
    this.packageService.updateStatus(change.id, change.newStatus);
    void sliding?.close();
  }
}
