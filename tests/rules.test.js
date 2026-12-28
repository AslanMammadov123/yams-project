import test from "node:test";
import assert from "node:assert/strict";
import { isBilkentEmail, getSectorIds, validSectorSelection, hasPdfHeader } from "../middleware/member2Rules.js";

test("Bilkent email accepted", () => {
    assert.ok(isBilkentEmail("demo@ug.bilkent.edu.tr"));
    assert.ok(isBilkentEmail("demo@bilkent.edu.tr"));
});

test("Non-Bilkent and deceptive domains rejected", () => {
    assert.equal(isBilkentEmail("demo@gmail.com"), false);
    assert.equal(isBilkentEmail("demo@bilkent.edu.tr.fake.com"), false);
});

test("One or no checkbox", () => {
    assert.deepEqual(getSectorIds("1"), ["1"]);
    assert.deepEqual(getSectorIds(undefined), []);
});

test("Five distinct sectors accepted", () => {
    assert.ok(validSectorSelection(["1","2","3","4","5"]));
});

test("Six sectors rejected", () => {
    assert.equal(validSectorSelection(["1","2","3","4","5","6"]), false);
});

test("Repeated or invalid sector ID rejected", () => {
    assert.equal(validSectorSelection(["1","1"]), false);
    assert.equal(validSectorSelection(["1","bad"]), false);
    assert.equal(validSectorSelection([{}]), false);
});

test("PDF signature verified", () => {
    assert.ok(hasPdfHeader(Buffer.from("%PDF-1.7")));
    assert.equal(hasPdfHeader(Buffer.from("NOT PDF")), false);
});
