import battery from "../../../assets/business/part-battery.webp";
import brake from "../../../assets/business/part-brake.webp";
import cabinFilter from "../../../assets/business/part-cabin-filter.webp";
import engineOil from "../../../assets/business/part-engine-oil.webp";
import fuelFilter from "../../../assets/business/part-fuel-filter.webp";
import sparkPlug from "../../../assets/business/part-spark-plug.webp";

/** Pictures for the services the backend names, matched on the English (or Azerbaijani) name. First match wins. */
const PICTURES: [RegExp, string][] = [
  [/brake|əyləc/i, brake],
  [/fuel filter|yanacaq/i, fuelFilter],
  [/cabin|salon|air filter|hava/i, cabinFilter],
  [/batter|akkumul/i, battery],
  [/spark|şam/i, sparkPlug],
  [/oil|yağ|fluid|maye/i, engineOil],
];

/** The picture of a service, or undefined when there is none (the table shows a wrench instead). */
export function servicePicture(...names: (string | undefined)[]): string | undefined {
  for (const name of names) {
    if (!name) continue;
    const hit = PICTURES.find(([re]) => re.test(name));
    if (hit) return hit[1];
  }
  return undefined;
}
