import { Component, inject, computed } from '@angular/core';
import { SimulationService } from '../../../core/services/simulation.service';
import { VehicleStatus } from '../../../core/models/vehicle.model';

@Component({
  selector: 'app-vehicle-list',
  templateUrl: './vehicle-list.component.html',
  styleUrl: './vehicle-list.component.css',
})
export class VehicleListComponent {
  private simulation = inject(SimulationService);
  vehicles = this.simulation.vehicles;

  activeCount = computed(
    () => this.vehicles().filter((v) => v.status !== VehicleStatus.IDLE).length
  );

  getStatusClass(status: VehicleStatus): string {
    switch (status) {
      case VehicleStatus.EN_ROUTE: return 'status-en-route';
      case VehicleStatus.DELIVERING: return 'status-delivering';
      default: return 'status-idle';
    }
  }
}
