import { expect, test } from "vitest";
import { deploymentTargets } from "./sync-plan.ts";

test("dashboard follows every opted-in production update, but never deploys from preflight", () => {
  expect(deploymentTargets(undefined)).toEqual([]);
  expect(deploymentTargets("--deploy=toi")).toEqual(["toi", "dashboard"]);
  expect(deploymentTargets("--deploy=author,apex")).toEqual(["author", "apex", "dashboard"]);
  expect(deploymentTargets("--deploy=city,apex")).toEqual(["city", "apex", "dashboard"]);
  expect(deploymentTargets("--deploy=job,apex")).toEqual(["job", "apex", "dashboard"]);
  expect(deploymentTargets("--deploy=dashboard")).toEqual(["dashboard"]);
  expect(() => deploymentTargets("--deploy=unknown")).toThrow("Invalid deployment target");
  expect(() => deploymentTargets("--deploy=toi,toi")).toThrow("Duplicate target");
});
