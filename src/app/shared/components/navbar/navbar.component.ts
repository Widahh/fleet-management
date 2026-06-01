import { Component, inject, computed } from '@angular/core';
import { SimulationService } from '../../../core/services/simulation.service';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent {
  private simulation = inject(SimulationService);
  stats = this.simulation.totalStats;

  currentTime = computed(() => {
    // This is just for display — we'll update it via an interval in the template
    return new Date().toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    });
  });
}
