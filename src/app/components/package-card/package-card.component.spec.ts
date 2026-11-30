import { TestBed } from '@angular/core/testing';

import type { PackageStatusChange, WarehousePackage } from '../../models/package.model';

import { PackageCardComponent } from './package-card.component';

const PKG: WarehousePackage = {
  id: 'abc',
  trackingCode: 'LTK-TEST-ES',
  destinationHub: 'Madrid',
  weightKg: 2,
  priority: 'CRITICAL',
  status: 'IN_TRANSIT',
  timestamp: new Date('2026-11-30T08:00:00'),
};

describe('PackageCardComponent', () => {
  it('emite statusChange al inspeccionar y no repite el estado actual', () => {
    const fixture = TestBed.createComponent(PackageCardComponent);
    fixture.componentRef.setInput('package', PKG);
    const emitted: PackageStatusChange[] = [];
    fixture.componentInstance.statusChange.subscribe((e) => emitted.push(e));

    fixture.componentInstance.inspect();
    fixture.componentRef.setInput('package', { ...PKG, status: 'INSPECTED' });
    fixture.componentInstance.inspect();

    expect(emitted).toEqual([{ id: 'abc', newStatus: 'INSPECTED' }]);
  });

  it('los botones de icono tienen nombre accesible', () => {
    const fixture = TestBed.createComponent(PackageCardComponent);
    fixture.componentRef.setInput('package', PKG);
    fixture.detectChanges();
    const labels = Array.from(fixture.nativeElement.querySelectorAll('ion-button')).map((b) =>
      (b as HTMLElement).getAttribute('aria-label'),
    );
    expect(labels).toEqual(['Marcar LTK-TEST-ES como inspeccionado', 'Marcar LTK-TEST-ES como rechazado']);
  });
});
