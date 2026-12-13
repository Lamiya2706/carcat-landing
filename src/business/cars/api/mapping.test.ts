import { describe, expect, it } from "vitest";
import { ApiError } from "../../api/http";
import { carToVehicle, plateFromApi, plateToApi, saveFailure, vehicleToApi, vinDetailsFromApi } from "./mapping";

const apiCar = {
  carId: 7,
  vin: "JTDBR32E720123456",
  plateNumber: "90 AB 123",
  brand: "Toyota",
  model: "Camry",
  modelYear: 2020,
  color: "White",
  colorId: 2,
  engineType: "Petrol",
  engineTypeId: 1,
  engineVolume: 2494,
  transmissionType: "",
  mileage: 12000,
  bodyType: "Sedan",
  vinProvidedFields: ["brand"],
};

describe("plates", () => {
  it("shows the API plate with hyphens and sends it without separators", () => {
    expect(plateFromApi("90 AB 123")).toBe("90-AB-123");
    expect(plateFromApi(null)).toBe("");
    expect(plateToApi("90-AB-123")).toBe("90AB123");
  });
});

describe("carToVehicle", () => {
  it("maps an API car to the panel's vehicle", () => {
    const v = carToVehicle(apiCar);
    expect(v).toMatchObject({
      id: "7",
      make: "Toyota",
      plate: "90-AB-123",
      engineType: "Petrol",
      engineCc: 2494,
      vinType: "standard",
      mileageKm: 12000,
      colorId: 2,
      maintenance: [],
    });
    expect(v.transmission).toBeUndefined();
  });

  it("treats a hyphenated chassis number as a special VIN and fills unknowns", () => {
    const v = carToVehicle({ carId: 1, vin: "ZZT240-0012345" });
    expect(v.vinType).toBe("special");
    expect(v.year).toBe(0);
    expect(v.mileageKm).toBe(0);
  });
});

describe("vehicleToApi", () => {
  it("builds the add / edit body", () => {
    const body = vehicleToApi(
      {
        vin: " JTDBR32E720123456 ",
        vinType: "standard",
        make: "Toyota",
        model: "Camry",
        plate: "90-AB-123",
        engineTypeId: 1,
        engineCc: 2494,
        mileageKm: 12000,
        year: 2020,
        colorId: 2,
        bodyType: "Sedan",
        vinProvidedFields: [],
      },
      carToVehicle({ ...apiCar, transmissionType: "Automatic" }),
    );
    expect(body).toMatchObject({ vin: "JTDBR32E720123456", plateNumber: "90AB123", engineVolume: 2494, transmissionType: "Automatic" });
    expect(body.vinProvidedFields).toBeUndefined();
  });
});

describe("vinDetailsFromApi", () => {
  it("drops blank values", () => {
    expect(vinDetailsFromApi({ vin: "X", brand: "", model: "Camry", vinProvidedFields: null })).toEqual({
      make: undefined,
      model: "Camry",
      year: undefined,
      bodyType: undefined,
      engineType: undefined,
      engineCc: undefined,
      transmission: undefined,
      vinProvidedFields: [],
    });
  });
});

describe("saveFailure", () => {
  it("puts a taken plate or VIN on its field", () => {
    expect(saveFailure(new ApiError("Conflict", 409, "Bu qeydiyyat nişanı mövcuddur"))).toMatchObject({ field: "plate" });
    expect(saveFailure(new ApiError("Conflict", 409, "A car with this VIN code already exists"))).toMatchObject({ field: "vin" });
  });

  it("uses its own text for validation errors and rethrows the rest", () => {
    expect(saveFailure(new ApiError("Bad Request", 400, "x")).error).toBe("Some details are not valid. Check them and try again.");
    expect(() => saveFailure(new ApiError("Server", 500, "boom"))).toThrow("boom");
    expect(() => saveFailure(new Error("other"))).toThrow("other");
  });
});
