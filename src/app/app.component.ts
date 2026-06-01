import { Component } from '@angular/core';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { MapComponent } from './features/map-tracking/map/map.component';
import { DispatchPanelComponent } from './features/dispatch/dispatch-panel/dispatch-panel.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  imports: [NavbarComponent, MapComponent, DispatchPanelComponent],
})
export class AppComponent {
  title = 'FleetCommand';
}
