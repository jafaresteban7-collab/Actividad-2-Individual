import { ChangeDetectionStrategy, Component, EventEmitter, Output, computed, input } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { IonBadge, IonButton, IonIcon, IonLabel } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { checkmarkCircleOutline, closeCircleOutline } from 'ionicons/icons';

import type { PackagePriority, PackageStatus, PackageStatusChange, WarehousePackage } from '../../models/package.model';

/** Texto en castellano para cada estado. */
const STATUS_LABEL: Record<PackageStatus, string> = {
  IN_TRANSIT: 'En tránsito',
  INSPECTED: 'Inspeccionado',
  REJECTED: 'Rechazado',
};

const PRIORITY_LABEL: Record<PackagePriority, string> = {
  CRITICAL: 'Crítica',
  STANDARD: 'Estándar',
  LOW: 'Baja',
};

/**
 * Tarjeta de paquete (componente presentacional).
 * No conoce el PackageService: recibe el paquete por input() y avisa al padre
 * con statusChange. Así se puede reutilizar en cualquier pantalla.
 */
@Component({
  selector: 'app-package-card',
  templateUrl: './package-card.component.html',
  styleUrls: ['./package-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonLabel, IonBadge, IonButton, IonIcon, DatePipe, DecimalPipe],
})
export class PackageCardComponent {
  /** Paquete a mostrar (obligatorio, de solo lectura). */
  readonly package = input.required<WarehousePackage>();

  /** Se emite cuando el operario marca el paquete como inspeccionado o rechazado. */
  @Output() readonly statusChange = new EventEmitter<PackageStatusChange>();

  readonly statusLabel = computed(() => STATUS_LABEL[this.package().status]);
  readonly priorityLabel = computed(() => PRIORITY_LABEL[this.package().priority]);
  readonly isPending = computed(() => this.package().status === 'IN_TRANSIT');

  constructor() {
    addIcons({ checkmarkCircleOutline, closeCircleOutline });
  }

  inspect(): void {
    this.emit('INSPECTED');
  }

  reject(): void {
    this.emit('REJECTED');
  }

  private emit(newStatus: PackageStatus): void {
    if (this.package().status === newStatus) return;
    this.statusChange.emit({ id: this.package().id, newStatus });
  }
}
