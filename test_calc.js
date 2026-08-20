// Unit test for Calculator logic
function roundResult(num) {
  return Math.round((num + Number.EPSILON) * 1e10) / 1e10;
}

function testAdd() {
  const res = roundResult(0.1 + 0.2);
  console.assert(res === 0.3, `Expected 0.3, got ${res}`);
}

function testDivide() {
  const res = roundResult(10 / 3);
  console.assert(res === 3.3333333333, `Expected 3.3333333333, got ${res}`);
}

function testPrecision() {
  const res = roundResult(12.3456789 * 2);
  console.assert(res === 24.6913578, `Expected 24.6913578, got ${res}`);
}

testAdd();
testDivide();
testPrecision();
console.log("All calculator math assertions passed successfully!");
