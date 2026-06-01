import { Component, inject, computed, signal } from '@angular/core';
import {
  CdkDrag,
  CdkDropList,
  CdkDragDrop,
} from '@angular/cdk/drag-drop';
import { SimulationService } from '../../../core/services/simulation.service';
import { PackageStatus } from '../../../core/models/package.model';
import { VehicleStatus } from '../../../core/models/vehicle.model';

@Component({
  selector: 'app-dispatch-panel',
  templateUrl: './dispatch-panel.component.html',
  styleUrl: './dispatch-panel.component.css',
  imports: [CdkDropList, CdkDrag],
})
export class DispatchPanelComponent {
  private simulation = inject(SimulationService);

  vehicles = this.simulation.vehicles;
  pendingPackages = this.simulation.pendingPackages;
  deliveredPackages = this.simulation.deliveredPackages;

  expandedVehicle = signal<string | null>(null);

  // Get connected drop list IDs for the pending list
  vehicleDropListIds = computed(() =>
    this.vehicles().map((v) => `vehicle-${v.id}`)
  );

  getPackagesForVehicle(vehicleId: string) {
    return this.simulation.getPackagesForVehicle(vehicleId);
  }

  toggleVehicle(vehicleId: string): void {
    this.expandedVehicle.update((current) =>
      current === vehicleId ? null : vehicleId
    );
  }

  onPackageDroppedOnVehicle(event: CdkDragDrop<any>, vehicleId: string): void {
    if (event.previousContainer !== event.container) {
      const packageId = event.item.data;
      if (packageId) {
        this.simulation.assignPackage(packageId, vehicleId);
      }
    }
  }

  onPackageReturnedToPending(event: CdkDragDrop<any>): void {
    if (event.previousContainer !== event.container) {
      const packageId = event.item.data;
      if (packageId) {
        this.simulation.unassignPackage(packageId);
      }
    }
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'PENDING': return '#f59e0b';
      case 'ASSIGNED': return '#22d3ee';
      case 'IN_TRANSIT': return '#10b981';
      case 'DELIVERED': return '#3b82f6';
      default: return '#64748b';
    }
  }

  getVehicleStatusLabel(status: VehicleStatus): string {
    switch (status) {
      case VehicleStatus.IDLE: return 'Inactivo';
      case VehicleStatus.EN_ROUTE: return 'En ruta';
      case VehicleStatus.DELIVERING: return 'Entregando';
      default: return status;
    }
  }

  getVehicleStatusColor(status: VehicleStatus): string {
    switch (status) {
      case VehicleStatus.IDLE: return '#64748b';
      case VehicleStatus.EN_ROUTE: return '#10b981';
      case VehicleStatus.DELIVERING: return '#f59e0b';
      default: return '#64748b';
    }
  }
}
