import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface CampusLocation {
    name: string;
    description: string;
    positionCoordinates: [bigint, bigint];
    category: string;
}
export interface EmergencyContact {
    name: string;
    phoneNumber: string;
}
export interface backendInterface {
    addEmergencyContact(name: string, phoneNumber: string): Promise<void>;
    addLocation(name: string, description: string, category: string, positionCoordinates: [bigint, bigint]): Promise<void>;
    getAllEmergencyContacts(): Promise<Array<EmergencyContact>>;
    getAllLocations(): Promise<Array<CampusLocation>>;
    getEmergencyContactsSortedByPhone(): Promise<Array<EmergencyContact>>;
    getLocationsByCategory(category: string): Promise<Array<CampusLocation>>;
}
