export function databaseUrl(value: string | undefined): string {
  if (!value) throw new Error('Local database configuration is missing.');
  let url: URL;
  try { url = new URL(value); } catch { throw new Error('Invalid local database configuration.'); }
  if (!['postgres:', 'postgresql:'].includes(url.protocol) || url.hostname !== '127.0.0.1' ||
      !/^\/exportready_kb(?:_test_[a-f0-9]{32})?$/.test(url.pathname) || url.search ||
      url.hash || !url.username || !url.password) {
    throw new Error('Only the dedicated loopback development database is supported.');
  }
  return url.href;
}

export function portNumber(value = '3001'): number {
  if (!/^[1-9]\d{0,4}$/.test(value) || Number(value) > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.');
  }
  return Number(value);
}
