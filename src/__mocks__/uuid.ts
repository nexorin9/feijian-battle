/**
 * UUID mock for Jest testing
 */
let counter = 0;
export const v4 = (): string => {
  counter++;
  return `test-uuid-${counter}-0000-0000-000000000000`;
};