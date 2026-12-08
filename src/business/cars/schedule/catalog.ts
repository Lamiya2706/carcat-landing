import battery from "../../../assets/business/part-battery.webp";
import brake from "../../../assets/business/part-brake.webp";
import cabinFilter from "../../../assets/business/part-cabin-filter.webp";
import engineOil from "../../../assets/business/part-engine-oil.webp";
import fuelFilter from "../../../assets/business/part-fuel-filter.webp";
import type { Drivetrain, SchedulePart, TransmissionType } from "./types";

/** Name (English source for t()) and picture of each service item. The oils share the oil bottle. */
export const PARTS: Record<SchedulePart, { label: string; image: string }> = {
  brakePads: { label: "Brake pads", image: brake },
  cabinFilter: { label: "Cabin filter", image: cabinFilter },
  engineOil: { label: "Engine oil", image: engineOil },
  fuelFilter: { label: "Fuel filter", image: fuelFilter },
  battery: { label: "Battery", image: battery },
  transmissionOil: { label: "Transmission oil", image: engineOil },
  differentialOil: { label: "Differential oil", image: engineOil },
  transferCaseOil: { label: "Transfer case oil", image: engineOil },
};

export const TRANSMISSION_TYPES: { value: TransmissionType; label: string }[] = [
  { value: "at4", label: "4-Speed Automatic (AT4)" },
  { value: "at6to8", label: "6–8 Speed Automatic (6AT/8AT)" },
  { value: "cvtDct", label: "CVT, DCT – Variator and dual-clutch transmissions" },
  { value: "manual", label: "Manual" },
];

export const DRIVETRAINS: { value: Drivetrain; label: string; hint: string }[] = [
  { value: "fwd", label: "Front Wheel Drive", hint: "No additional oil services" },
  { value: "rwd", label: "Rear Wheel Drive", hint: "Differential oil service" },
  { value: "awd", label: "All Wheel Drive", hint: "Differential & transfer case oil services" },
];
