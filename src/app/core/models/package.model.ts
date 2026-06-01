export enum PackageStatus {
  PENDING = 'PENDING',
  ASSIGNED = 'ASSIGNED',
  IN_TRANSIT = 'IN_TRANSIT',
  DELIVERED = 'DELIVERED',
}

export interface Package {
  id: string;
  label: string;
  description: string;
  weight: number;
  destinationLat: number;
  destinationLng: number;
  destinationAddress: string;
  status: PackageStatus;
  assignedVehicleId: string | null;
}
