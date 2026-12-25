import vm from 'node:vm';

/**
 * Switches the time zone of the running test process.
 *
 * Jest gives every test file its own copy of process.env, so assigning TZ inside a test never
 * reaches Node. vm.runInThisContext evaluates code against the real process object, and Node
 * re-reads the zone as soon as the real TZ variable changes.
 */
const setRealTimeZone = vm.runInThisContext(`(zone) => {
  if (zone === undefined) {
    delete process.env.TZ;
  } else {
    process.env.TZ = zone;
  }
}`);
const getRealTimeZone = vm.runInThisContext('() => process.env.TZ');

/** Runs the surrounding describe block in the given IANA zone and restores the old one after. */
export function setTimeZoneForSuite(zone) {
  let original;
  beforeAll(() => {
    original = getRealTimeZone();
    setRealTimeZone(zone);
  });
  afterAll(() => {
    setRealTimeZone(original);
  });
}
