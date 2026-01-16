export const checksum = (buf) =>
  buf.reduce((a, b) => (a + b) % 256, 0);
