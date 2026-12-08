import { describe, expect, it } from "vitest";
import { EMPTY_VALUES, formFieldFor, normalizePlate, normalizeVin, valuesFromVehicle, vehicleFormSchema, type VehicleFormValues } from "./schema";

const valid: VehicleFormValues = {
  vinType: "standard",
  vin: "1HGCM82633A004352",
  make: "Toyota",
  model: "Camry",
  plate: "99-ES-002",
  fuel: "petrol",
  mileage: "125600",
  engineCc: "2494",
  year: "2020",
  color: "White",
  bodyType: "Sedan",
};

const errorsOf = (values: VehicleFormValues) => {
  const result = vehicleFormSchema.safeParse(values);
  // like the form resolver: the first problem of each field
  return result.success ? {} : Object.fromEntries(result.error.issues.reverse().map((i) => [i.path.join("."), i.message]));
};

describe("vehicleFormSchema", () => {
  it("turns valid form values into what the API expects", () => {
    expect(vehicleFormSchema.parse(valid)).toEqual({
      vin: "1HGCM82633A004352",
      vinType: "standard",
      make: "Toyota",
      model: "Camry",
      plate: "99-ES-002",
      fuel: "petrol",
      mileageKm: 125600,
      engineLitres: 2.5,
      year: 2020,
      color: "White",
      bodyType: "Sedan",
    });
  });

  it("reports every missing field at once", () => {
    const errors = errorsOf(EMPTY_VALUES);
    for (const field of ["vin", "make", "model", "plate", "fuel", "mileage", "engineCc", "year", "color", "bodyType"]) {
      expect(errors[field], field).toBe("This field is required.");
    }
  });

  it("checks a standard VIN: 17 characters without I, O or Q", () => {
    expect(errorsOf({ ...valid, vin: "1HGCM82633A00435" }).vin).toMatch(/17 letters/);
    expect(errorsOf({ ...valid, vin: "1HGCM82633A00435O" }).vin).toMatch(/17 letters/);
    expect(errorsOf(valid).vin).toBeUndefined();
  });

  it("checks a special VIN against the chassis-number format", () => {
    expect(errorsOf({ ...valid, vinType: "special", vin: "V46W-0102345" }).vin).toBeUndefined();
    expect(errorsOf({ ...valid, vinType: "special", vin: "1HGCM82633A004352" }).vin).toMatch(/V46W-0102345/);
  });

  it("shows the VIN format error together with other errors", () => {
    const errors = errorsOf({ ...valid, vin: "SHORT", make: "" });
    expect(errors.vin).toMatch(/17 letters/);
    expect(errors.make).toBe("This field is required.");
  });

  it("checks the plate format", () => {
    expect(errorsOf({ ...valid, plate: "99ES002" }).plate).toBe("Use the format 99-AA-999.");
  });

  it("needs an engine size between 500 and 10,000 cm³ unless the car is electric", () => {
    expect(errorsOf({ ...valid, engineCc: "" }).engineCc).toBe("This field is required.");
    expect(errorsOf({ ...valid, engineCc: "120" }).engineCc).toMatch(/cm³/);
    const electric = vehicleFormSchema.parse({ ...valid, fuel: "electric", engineCc: "" });
    expect(electric.engineLitres).toBeUndefined();
  });

  it("rejects an impossible mileage", () => {
    expect(errorsOf({ ...valid, mileage: "2000001" }).mileage).toBe("That mileage looks too high.");
  });
});

describe("normalizers", () => {
  it("formats plates while typing", () => {
    expect(normalizePlate("99es002")).toBe("99-ES-002");
    expect(normalizePlate("9")).toBe("9");
    expect(normalizePlate("99-e")).toBe("99-E");
  });

  it("upper-cases VINs and drops other characters", () => {
    expect(normalizeVin("1hgcm 8263_3a004352xyz")).toBe("1HGCM82633A004352");
  });
});

describe("form <-> API", () => {
  it("fills the form from a car, engine size in cm³", () => {
    const values = valuesFromVehicle({ id: "1", ...vehicleFormSchema.parse(valid), maintenance: [] });
    expect(values).toEqual({ ...valid, engineCc: "2500" });
  });

  it("maps server field names to form fields", () => {
    expect(formFieldFor("mileageKm")).toBe("mileage");
    expect(formFieldFor("engineLitres")).toBe("engineCc");
    expect(formFieldFor(undefined)).toBeUndefined();
  });
});
