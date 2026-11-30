import { Injectable, computed, signal } from '@angular/core';

import type { PackagePriority, PackageStatus, WarehousePackage } from '../models/package.model';
import { TRACKING_CODE_PATTERN } from '../models/package.model';

/** Datos de partida (mock). Se congelan para que nadie pueda mutarlos. */
const INITIAL_PACKAGES: readonly WarehousePackage[] = Object.freeze([
  pkg('3f1c2a9e-8b4d-4c1a-9e7f-1a2b3c4d5e01', 'LTK-A1B2-ES', 'Madrid - Coslada', 12.4, 'CRITICAL', 'IN_TRANSIT', '2026-11-30T07:42:00'),
  pkg('3f1c2a9e-8b4d-4c1a-9e7f-1a2b3c4d5e02', 'LTK-C3D4-ES', 'Barcelona - Zona Franca', 3.1, 'STANDARD', 'INSPECTED', '2026-11-30T07:45:00'),
  pkg('3f1c2a9e-8b4d-4c1a-9e7f-1a2b3c4d5e03', 'LTK-E5F6-ES', 'Valencia - Puerto', 27.8, 'LOW', 'REJECTED', '2026-11-30T07:51:00'),
  pkg('3f1c2a9e-8b4d-4c1a-9e7f-1a2b3c4d5e04', 'LTK-G7H8-ES', 'Sevilla - Majarabique', 8.0, 'STANDARD', 'IN_TRANSIT', '2026-11-30T07:58:00'),
  pkg('3f1c2a9e-8b4d-4c1a-9e7f-1a2b3c4d5e05', 'LTK-J9K0-ES', 'Zaragoza - Plaza', 1.6, 'CRITICAL', 'IN_TRANSIT', '2026-11-30T08:03:00'),
  pkg('3f1c2a9e-8b4d-4c1a-9e7f-1a2b3c4d5e06', 'LTK-L2M3-ES', 'Bilbao - Arasur', 15.2, 'LOW', 'IN_TRANSIT', '2026-11-30T08:10:00'),
  pkg('3f1c2a9e-8b4d-4c1a-9e7f-1a2b3c4d5e07', 'LTK-N4P5-ES', 'Madrid - Coslada', 4.9, 'STANDARD', 'INSPECTED', '2026-11-30T08:14:00'),
]);

function pkg(
  id: string,
  trackingCode: string,
  destinationHub: string,
  weightKg: number,
  priority: PackagePriority,
  status: PackageStatus,
  isoDate: string,
): WarehousePackage {
  if (!TRACKING_CODE_PATTERN.test(trackingCode)) {
    throw new Error(`Código de seguimiento no válido: ${trackingCode}`);
  }
  return Object.freeze({ id, trackingCode, destinationHub, weightKg, priority, status, timestamp: new Date(isoDate) });
}

/**
 * Fuente única de verdad de los paquetes (capa Model del MVVM).
 * El estado vive en una signal privada; hacia fuera solo se expone en lectura.
 */
@Injectable({ providedIn: 'root' })
export class PackageService {
  private readonly _packages = signal<readonly WarehousePackage[]>(INITIAL_PACKAGES);

  /** Lista de paquetes de solo lectura. */
  readonly packages = this._packages.asReadonly();

  /** Recuento por estado, útil para el resumen de la cabecera. */
  readonly stats = computed(() => {
    const list = this._packages();
    return {
      total: list.length,
      inTransit: list.filter((p) => p.status === 'IN_TRANSIT').length,
      inspected: list.filter((p) => p.status === 'INSPECTED').length,
      rejected: list.filter((p) => p.status === 'REJECTED').length,
    };
  });

  /** Cambia el estado de un paquete sin mutar el array (se crea uno nuevo). */
  updateStatus(id: string, newStatus: PackageStatus): void {
    this._packages.update((list) =>
      list.map((p) => (p.id === id ? Object.freeze({ ...p, status: newStatus }) : p)),
    );
  }
}
