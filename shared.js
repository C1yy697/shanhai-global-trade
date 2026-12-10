(() => {
  'use strict';
  const KEY = 'shanhai-cross-workspace-v1';
  const empty = { version: 1, batches: [], links: [], updatedAt: '' };
  function read() {
    try { return { ...empty, ...(JSON.parse(localStorage.getItem(KEY)) || {}) }; }
    catch (_) { return { ...empty }; }
  }
  function write(next) {
    const value = { ...read(), ...next, version: 1, updatedAt: new Date().toISOString() };
    try { localStorage.setItem(KEY, JSON.stringify(value)); } catch (_) {}
    return value;
  }
  function mergeBatches(batches) {
    const byId = new Map(read().batches.map(batch => [batch.id, batch]));
    for (const batch of batches || []) if (batch?.id) byId.set(batch.id, batch);
    return write({ batches: [...byId.values()] });
  }
  window.ShanhaiBridge = {
    key: KEY,
    read,
    batches: () => read().batches,
    getBatch: id => read().batches.find(batch => batch.id === id),
    saveBatches: mergeBatches,
    replaceBatches: batches => write({ batches: (batches || []).filter(batch => batch?.id) }),
    productCode(id) {
      const value = String(id || '').trim();
      if (!value) return '';
      if (value.startsWith('WZ-PR-')) return value;
      return ({ yb: 'WZ-PR-YM-001', tea: 'WZ-PR-TEA-002', nori: 'WZ-PR-NT-003' })[value] || `WZ-PR-${value.toUpperCase()}`;
    },
    link(record) {
      const current = read();
      const links = current.links.filter(item => item.id !== record.id);
      links.unshift(record);
      return write({ links });
    }
  };
})();
