export enum VehicleStatus {
  IDLE = 'IDLE',
  EN_ROUTE = 'EN_ROUTE',
  DELIVERING = 'DELIVERING',
}

export interface Vehicle {
  id: string;
  plate: string;
  driverName: string;
  lat: number;
  lng: number;
  status: VehicleStatus;
  assignedPackageIds: string[];
  color: string;
}
