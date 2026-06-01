import {
  Component,
  AfterViewInit,
  OnDestroy,
  inject,
  effect,
  ElementRef,
  viewChild,
} from '@angular/core';
import * as L from 'leaflet';
import { SimulationService } from '../../../core/services/simulation.service';
import { Vehicle, VehicleStatus } from '../../../core/models/vehicle.model';
import { PackageStatus } from '../../../core/models/package.model';

@Component({
  selector: 'app-map',
  templateUrl: './map.component.html',
  styleUrl: './map.component.css',
})
export class MapComponent implements AfterViewInit, OnDestroy {
  private simulation = inject(SimulationService);
  private map!: L.Map;
  private vehicleMarkers = new Map<string, L.Marker>();
  private packageMarkers = new Map<string, L.CircleMarker>();
  private routeLines = new Map<string, L.Polyline>();

  mapContainer = viewChild.required<ElementRef>('mapContainer');

  constructor() {
    // Reactive effect: update markers when vehicles change
    effect(() => {
      const vehicles = this.simulation.vehicles();
      const packages = this.simulation.packages();
      if (this.map) {
        this.updateVehicleMarkers(vehicles);
        this.updateRouteLines(vehicles);
        this.updatePackageMarkers();
      }
    });
  }

  ngAfterViewInit(): void {
    this.initMap();
    this.addInitialMarkers();
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
  }

  private initMap(): void {
    // Fix default marker icon path issue with Angular CLI builds
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
    });

    this.map = L.map(this.mapContainer().nativeElement, {
      center: [40.4168, -3.7038],
      zoom: 14,
      zoomControl: false,
      attributionControl: false,
    });

    // Dark tile layer
    L.tileLayer(
      'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
      {
        maxZoom: 19,
        subdomains: 'abcd',
      }
    ).addTo(this.map);

    // Custom zoom control position
    L.control.zoom({ position: 'bottomright' }).addTo(this.map);

    // Attribution
    L.control
      .attribution({ position: 'bottomright', prefix: false })
      .addAttribution('© <a href="https://carto.com">CARTO</a> © <a href="https://osm.org">OSM</a>')
      .addTo(this.map);
  }

  private createVehicleIcon(vehicle: Vehicle): L.DivIcon {
    const isActive = vehicle.status !== VehicleStatus.IDLE;
    const pulseClass = isActive ? 'marker-pulse' : '';

    return L.divIcon({
      className: 'custom-vehicle-marker',
      html: `
        <div class="vehicle-marker-wrapper">
          <div class="vehicle-marker-pulse ${pulseClass}" style="background: ${vehicle.color}20; border-color: ${vehicle.color}40;"></div>
          <div class="vehicle-marker-body" style="background: ${vehicle.color}; box-shadow: 0 4px 12px ${vehicle.color}60;">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" width="18" height="18">
              <path d="M10 17h4V5H2v12h3"/>
              <path d="M20 17h2v-3.34a4 4 0 0 0-1.17-2.83L19 9h-5v8h1"/>
              <circle cx="7.5" cy="17.5" r="2.5"/>
              <circle cx="17.5" cy="17.5" r="2.5"/>
            </svg>
          </div>
          <div class="vehicle-marker-label" style="background: ${vehicle.color}; box-shadow: 0 2px 8px ${vehicle.color}40;">${vehicle.plate}</div>
        </div>
      `,
      iconSize: [48, 56],
      iconAnchor: [24, 28],
      popupAnchor: [0, -28],
    });
  }

  private createPopupContent(vehicle: Vehicle): string {
    const statusColors: Record<string, string> = {
      IDLE: '#64748b',
      EN_ROUTE: '#10b981',
      DELIVERING: '#f59e0b',
    };
    const statusLabels: Record<string, string> = {
      IDLE: 'Inactivo',
      EN_ROUTE: 'En ruta',
      DELIVERING: 'Entregando',
    };
    const pkgs = this.simulation.getPackagesForVehicle(vehicle.id);

    return `
      <div style="min-width: 200px; padding: 4px;">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
          <div style="width: 32px; height: 32px; border-radius: 8px; background: ${vehicle.color}20; display: flex; align-items: center; justify-content: center;">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${vehicle.color}" stroke-width="2" width="18" height="18">
              <path d="M10 17h4V5H2v12h3"/><path d="M20 17h2v-3.34a4 4 0 0 0-1.17-2.83L19 9h-5v8h1"/>
              <circle cx="7.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>
            </svg>
          </div>
          <div>
            <div style="font-weight: 700; font-size: 14px; color: #f1f5f9;">${vehicle.plate}</div>
            <div style="font-size: 11px; color: #94a3b8;">${vehicle.driverName}</div>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 8px;">
          <span style="width: 8px; height: 8px; border-radius: 50%; background: ${statusColors[vehicle.status]};"></span>
          <span style="font-size: 12px; color: ${statusColors[vehicle.status]}; font-weight: 600;">${statusLabels[vehicle.status]}</span>
        </div>
        ${pkgs.length > 0 ? `
          <div style="border-top: 1px solid #334155; padding-top: 8px;">
            <div style="font-size: 11px; color: #64748b; margin-bottom: 4px; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600;">Paquetes (${pkgs.length})</div>
            ${pkgs.map(p => `
              <div style="font-size: 12px; color: #cbd5e1; padding: 2px 0;">
                📦 ${p.label} — ${p.description}
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;
  }

  private addInitialMarkers(): void {
    const vehicles = this.simulation.vehicles();
    vehicles.forEach((v) => {
      const marker = L.marker([v.lat, v.lng], {
        icon: this.createVehicleIcon(v),
      }).addTo(this.map);
      marker.bindPopup(this.createPopupContent(v), {
        closeButton: true,
        maxWidth: 280,
      });
      this.vehicleMarkers.set(v.id, marker);
    });

    this.updatePackageMarkers();
  }

  private updateVehicleMarkers(vehicles: Vehicle[]): void {
    vehicles.forEach((v) => {
      const marker = this.vehicleMarkers.get(v.id);
      if (marker) {
        marker.setLatLng([v.lat, v.lng]);
        marker.setIcon(this.createVehicleIcon(v));
        marker.setPopupContent(this.createPopupContent(v));
      }
    });
  }

  private updatePackageMarkers(): void {
    const packages = this.simulation.packages();

    // Remove old package markers
    this.packageMarkers.forEach((marker) => marker.remove());
    this.packageMarkers.clear();

    packages.forEach((pkg) => {
      if (pkg.status === PackageStatus.DELIVERED) return;

      const color =
        pkg.status === PackageStatus.PENDING
          ? '#f59e0b'
          : pkg.status === PackageStatus.ASSIGNED
          ? '#22d3ee'
          : '#10b981';

      const marker = L.circleMarker([pkg.destinationLat, pkg.destinationLng], {
        radius: 6,
        fillColor: color,
        color: color,
        weight: 2,
        opacity: 0.8,
        fillOpacity: 0.4,
      }).addTo(this.map);

      marker.bindPopup(
        `<div style="padding: 4px;">
          <div style="font-weight: 700; color: #f1f5f9; font-size: 13px;">📦 ${pkg.label}</div>
          <div style="font-size: 12px; color: #94a3b8; margin-top: 2px;">${pkg.description}</div>
          <div style="font-size: 11px; color: #64748b; margin-top: 4px;">${pkg.destinationAddress}</div>
          <div style="font-size: 11px; color: ${color}; margin-top: 4px; font-weight: 600;">${pkg.weight} kg</div>
        </div>`,
        { maxWidth: 220 }
      );

      this.packageMarkers.set(pkg.id, marker);
    });
  }

  private updateRouteLines(vehicles: Vehicle[]): void {
    // Remove old lines
    this.routeLines.forEach((line) => line.remove());
    this.routeLines.clear();

    vehicles.forEach((v) => {
      if (v.status === VehicleStatus.EN_ROUTE && v.assignedPackageIds.length > 0) {
        const pkgs = this.simulation.getPackagesForVehicle(v.id);
        pkgs.forEach((pkg) => {
          if (pkg.status !== PackageStatus.DELIVERED) {
            const line = L.polyline(
              [
                [v.lat, v.lng],
                [pkg.destinationLat, pkg.destinationLng],
              ],
              {
                color: v.color,
                weight: 2,
                opacity: 0.4,
                dashArray: '8, 8',
              }
            ).addTo(this.map);
            this.routeLines.set(`${v.id}-${pkg.id}`, line);
          }
        });
      }
    });
  }
}
