// Simple smoke test for the code review dashboard
describe('Code Review Dashboard', () => {
  it('should load without errors', () => {
    // Mock DOM environment
    const { JSDOM } = require('jsdom');
    const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>');
    global.document = dom.window.document;
    global.window = dom.window;
    
    // Test that main.js can be loaded
    const main = require('../src/main.js');
    expect(main).toBeDefined();
  });

  it('should have proper package.json configuration', () => {
    const pkg = require('../package.json');
    
    expect(pkg.name).toBe('laude-code-review');
    expect(pkg.scripts.dev).toBeDefined();
    expect(pkg.scripts.build).toBeDefined();
    expect(pkg.dependencies).toBeDefined();
  });
});