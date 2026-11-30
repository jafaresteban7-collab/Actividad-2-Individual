import { TestBed } from '@angular/core/testing';

import { TRACKING_CODE_PATTERN } from '../models/package.model';

import { PackageService } from './package.service';

describe('PackageService', () => {
  let service: PackageService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PackageService);
  });

  it('carga paquetes con código LTK-XXXX-ES válido', () => {
    expect(service.packages().length).toBeGreaterThan(0);
    for (const p of service.packages()) expect(p.trackingCode).toMatch(TRACKING_CODE_PATTERN);
  });

  it('updateStatus crea un array nuevo y actualiza las estadísticas', () => {
    const before = service.packages();
    const target = before.find((p) => p.status === 'IN_TRANSIT')!;
    const inspected = service.stats().inspected;

    service.updateStatus(target.id, 'INSPECTED');

    expect(service.packages()).not.toBe(before);
    expect(service.packages().find((p) => p.id === target.id)?.status).toBe('INSPECTED');
    expect(service.stats().inspected).toBe(inspected + 1);
    expect(target.status).toBe('IN_TRANSIT'); // el objeto original no se muta
  });
});
