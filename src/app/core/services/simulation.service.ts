import { Injectable, signal, computed } from '@angular/core';
import { Vehicle, VehicleStatus } from '../models/vehicle.model';
import { Package, PackageStatus } from '../models/package.model';

// Madrid bounding box for simulation
const MADRID_CENTER = { lat: 40.4168, lng: -3.7038 };
const MADRID_BOUNDS = {
  latMin: 40.39,
  latMax: 40.45,
  lngMin: -3.74,
  lngMax: -3.66,
};

const VEHICLE_COLORS = ['#10b981', '#22d3ee', '#f59e0b', '#ef4444', '#8b5cf6'];

const INITIAL_VEHICLES: Vehicle[] = [
  {
    id: 'v1',
    plate: 'MAD-1001',
    driverName: 'Carlos García',
    lat: 40.4168,
    lng: -3.7038,
    status: VehicleStatus.IDLE,
    assignedPackageIds: [],
    color: VEHICLE_COLORS[0],
  },
  {
    id: 'v2',
    plate: 'MAD-2002',
    driverName: 'María López',
    lat: 40.4256,
    lng: -3.6922,
    status: VehicleStatus.IDLE,
    assignedPackageIds: [],
    color: VEHICLE_COLORS[1],
  },
  {
    id: 'v3',
    plate: 'MAD-3003',
    driverName: 'Javier Martín',
    lat: 40.4095,
    lng: -3.7145,
    status: VehicleStatus.IDLE,
    assignedPackageIds: [],
    color: VEHICLE_COLORS[2],
  },
  {
    id: 'v4',
    plate: 'MAD-4004',
    driverName: 'Ana Fernández',
    lat: 40.4320,
    lng: -3.6760,
    status: VehicleStatus.IDLE,
    assignedPackageIds: [],
    color: VEHICLE_COLORS[3],
  },
  {
    id: 'v5',
    plate: 'MAD-5005',
    driverName: 'Pedro Sánchez R.',
    lat: 40.4400,
    lng: -3.7100,
    status: VehicleStatus.IDLE,
    assignedPackageIds: [],
    color: VEHICLE_COLORS[4],
  },
];

const INITIAL_PACKAGES: Package[] = [
  {
    id: 'p1',
    label: 'PKG-0001',
    description: 'Electrónica — TV 55"',
    weight: 18.5,
    destinationLat: 40.4200,
    destinationLng: -3.7100,
    destinationAddress: 'Gran Vía 32, Madrid',
    status: PackageStatus.PENDING,
    assignedVehicleId: null,
  },
  {
    id: 'p2',
    label: 'PKG-0002',
    description: 'Ropa — Pedido online',
    weight: 2.3,
    destinationLat: 40.4150,
    destinationLng: -3.6850,
    destinationAddress: 'Calle Alcalá 78, Madrid',
    status: PackageStatus.PENDING,
    assignedVehicleId: null,
  },
  {
    id: 'p3',
    label: 'PKG-0003',
    description: 'Alimentación — Frescos',
    weight: 8.1,
    destinationLat: 40.4300,
    destinationLng: -3.7000,
    destinationAddress: 'Paseo de la Castellana 120, Madrid',
    status: PackageStatus.PENDING,
    assignedVehicleId: null,
  },
  {
    id: 'p4',
    label: 'PKG-0004',
    description: 'Farmacia — Urgente',
    weight: 0.5,
    destinationLat: 40.4100,
    destinationLng: -3.7200,
    destinationAddress: 'Calle Mayor 15, Madrid',
    status: PackageStatus.PENDING,
    assignedVehicleId: null,
  },
  {
    id: 'p5',
    label: 'PKG-0005',
    description: 'Muebles — Estantería',
    weight: 25.0,
    destinationLat: 40.4350,
    destinationLng: -3.6900,
    destinationAddress: 'Calle Serrano 45, Madrid',
    status: PackageStatus.PENDING,
    assignedVehicleId: null,
  },
  {
    id: 'p6',
    label: 'PKG-0006',
    description: 'Documentos — Legal',
    weight: 0.3,
    destinationLat: 40.4220,
    destinationLng: -3.7150,
    destinationAddress: 'Plaza España 8, Madrid',
    status: PackageStatus.PENDING,
    assignedVehicleId: null,
  },
  {
    id: 'p7',
    label: 'PKG-0007',
    description: 'Deportes — Bicicleta',
    weight: 12.0,
    destinationLat: 40.4380,
    destinationLng: -3.6800,
    destinationAddress: 'Calle Goya 22, Madrid',
    status: PackageStatus.PENDING,
    assignedVehicleId: null,
  },
  {
    id: 'p8',
    label: 'PKG-0008',
    description: 'Librería — Enciclopedia',
    weight: 6.7,
    destinationLat: 40.4050,
    destinationLng: -3.6950,
    destinationAddress: 'Calle Atocha 55, Madrid',
    status: PackageStatus.PENDING,
    assignedVehicleId: null,
  },
  {
    id: 'p9',
    label: 'PKG-0009',
    description: 'Tecnología — Laptop',
    weight: 3.2,
    destinationLat: 40.4280,
    destinationLng: -3.7080,
    destinationAddress: 'Calle Princesa 10, Madrid',
    status: PackageStatus.PENDING,
    assignedVehicleId: null,
  },
  {
    id: 'p10',
    label: 'PKG-0010',
    description: 'Hogar — Lámpara diseño',
    weight: 4.8,
    destinationLat: 40.4130,
    destinationLng: -3.6780,
    destinationAddress: 'Calle Velázquez 30, Madrid',
    status: PackageStatus.PENDING,
    assignedVehicleId: null,
  },
];

@Injectable({ providedIn: 'root' })
export class SimulationService {
  // ── Core state signals ─────────────────────────────────────
  readonly vehicles = signal<Vehicle[]>(
    structuredClone(INITIAL_VEHICLES)
  );
  readonly packages = signal<Package[]>(
    structuredClone(INITIAL_PACKAGES)
  );

  // ── Computed signals ───────────────────────────────────────
  readonly pendingPackages = computed(() =>
    this.packages().filter((p) => p.status === PackageStatus.PENDING)
  );
  readonly assignedPackages = computed(() =>
    this.packages().filter(
      (p) =>
        p.status === PackageStatus.ASSIGNED ||
        p.status === PackageStatus.IN_TRANSIT
    )
  );
  readonly deliveredPackages = computed(() =>
    this.packages().filter((p) => p.status === PackageStatus.DELIVERED)
  );
  readonly activeVehicles = computed(() =>
    this.vehicles().filter((v) => v.status !== VehicleStatus.IDLE)
  );
  readonly totalStats = computed(() => ({
    totalVehicles: this.vehicles().length,
    activeVehicles: this.activeVehicles().length,
    pendingPackages: this.pendingPackages().length,
    assignedPackages: this.assignedPackages().length,
    deliveredPackages: this.deliveredPackages().length,
  }));

  private intervalId: ReturnType<typeof setInterval> | null = null;

  constructor() {
    this.startSimulation();
  }

  // ── Simulation engine ──────────────────────────────────────
  startSimulation(): void {
    if (this.intervalId) return;

    this.intervalId = setInterval(() => {
      this.vehicles.update((vehicles) =>
        vehicles.map((v) => {
          if (
            v.status === VehicleStatus.EN_ROUTE &&
            v.assignedPackageIds.length > 0
          ) {
            // Move towards first assigned package destination
            const targetPkg = this.packages().find(
              (p) => p.id === v.assignedPackageIds[0]
            );
            if (targetPkg) {
              const dlat = targetPkg.destinationLat - v.lat;
              const dlng = targetPkg.destinationLng - v.lng;
              const distance = Math.sqrt(dlat * dlat + dlng * dlng);

              if (distance < 0.002) {
                // Arrived — deliver the package
                this.deliverPackage(targetPkg.id);
                const remaining = v.assignedPackageIds.filter(
                  (id) => id !== targetPkg.id
                );
                return {
                  ...v,
                  lat: targetPkg.destinationLat,
                  lng: targetPkg.destinationLng,
                  assignedPackageIds: remaining,
                  status:
                    remaining.length > 0
                      ? VehicleStatus.EN_ROUTE
                      : VehicleStatus.IDLE,
                };
              }

              // Move a step towards target
              const step = 0.0015 + Math.random() * 0.001;
              const angle = Math.atan2(dlng, dlat);
              const jitter = (Math.random() - 0.5) * 0.0005;
              return {
                ...v,
                lat: v.lat + Math.cos(angle) * step + jitter,
                lng: v.lng + Math.sin(angle) * step + jitter,
              };
            }
          }

          // IDLE vehicles drift slightly (simulating engine idle/parking)
          if (v.status === VehicleStatus.IDLE) {
            return {
              ...v,
              lat: v.lat + (Math.random() - 0.5) * 0.0003,
              lng: v.lng + (Math.random() - 0.5) * 0.0003,
            };
          }

          return v;
        })
      );
    }, 3000);
  }

  stopSimulation(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  // ── Package assignment ─────────────────────────────────────
  assignPackage(packageId: string, vehicleId: string): void {
    // Update package
    this.packages.update((packages) =>
      packages.map((p) =>
        p.id === packageId
          ? { ...p, status: PackageStatus.ASSIGNED, assignedVehicleId: vehicleId }
          : p
      )
    );

    // Update vehicle
    this.vehicles.update((vehicles) =>
      vehicles.map((v) =>
        v.id === vehicleId
          ? {
              ...v,
              assignedPackageIds: [...v.assignedPackageIds, packageId],
              status: VehicleStatus.EN_ROUTE,
            }
          : v
      )
    );
  }

  unassignPackage(packageId: string): void {
    const pkg = this.packages().find((p) => p.id === packageId);
    if (!pkg || !pkg.assignedVehicleId) return;

    const vehicleId = pkg.assignedVehicleId;

    // Update package
    this.packages.update((packages) =>
      packages.map((p) =>
        p.id === packageId
          ? { ...p, status: PackageStatus.PENDING, assignedVehicleId: null }
          : p
      )
    );

    // Update vehicle
    this.vehicles.update((vehicles) =>
      vehicles.map((v) => {
        if (v.id === vehicleId) {
          const remaining = v.assignedPackageIds.filter((id) => id !== packageId);
          return {
            ...v,
            assignedPackageIds: remaining,
            status: remaining.length > 0 ? VehicleStatus.EN_ROUTE : VehicleStatus.IDLE,
          };
        }
        return v;
      })
    );
  }

  private deliverPackage(packageId: string): void {
    this.packages.update((packages) =>
      packages.map((p) =>
        p.id === packageId
          ? { ...p, status: PackageStatus.DELIVERED }
          : p
      )
    );
  }

  // ── Utility ────────────────────────────────────────────────
  getVehicleById(id: string): Vehicle | undefined {
    return this.vehicles().find((v) => v.id === id);
  }

  getPackagesForVehicle(vehicleId: string): Package[] {
    return this.packages().filter((p) => p.assignedVehicleId === vehicleId);
  }
}
