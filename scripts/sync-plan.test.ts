import { expect, test } from "vitest";
import { deploymentTargets, sourceRevision } from "./sync-plan.ts";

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

test("dashboard tracks changes in every source, while standalone Worker revisions remain scoped", () => {
  const revisions = { toi: "a", ehon: "b", nayami: "c" };
  expect(sourceRevision("dashboard", revisions, "code")).toBe("a:b:c");
  expect(sourceRevision("dashboard", { ...revisions, ehon: "new" }, "code")).toBe("a:new:c");
  expect(sourceRevision("apex", revisions, "code")).toBe("a:b:c");
  expect(sourceRevision("author", revisions, "code")).toBe("code");
  expect(sourceRevision("city", revisions, "code")).toBe("code");
  expect(sourceRevision("job", revisions, "code")).toBe("code");
  expect(sourceRevision("toi", revisions, "code")).toBe("a");
});
