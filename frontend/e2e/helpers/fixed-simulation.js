/** Advance the existing DEV simulation clock while keyboard controls are held. */
export async function advanceSimulationUntil(page, expression, timeout = 20_000, stepsPerPoll = 6) {
  await page.waitForFunction(({ condition, steps }) => {
    const root = document.querySelector('[data-urban-root]');
    if (!root?.advanceSimulationForTest) throw new Error('Fixed-step E2E simulation mode was not enabled.');
    root.advanceSimulationForTest(steps);
    return Function('root', `return ${condition};`)(root);
  }, { condition: expression, steps: stepsPerPoll }, { timeout, polling: 'raf' });
}

export async function advanceSimulationSteps(page, steps) {
  await page.evaluate((count) => {
    const root = document.querySelector('[data-urban-root]');
    if (!root?.advanceSimulationForTest) throw new Error('Fixed-step E2E simulation mode was not enabled.');
    root.advanceSimulationForTest(count);
  }, steps);
}

export async function brakeToStationary(page) {
  await page.keyboard.down('Space');
  await advanceSimulationUntil(page, "root.querySelector('[data-speed]').textContent === '0'", 8_000);
  await advanceSimulationUntil(page, 'Math.abs(Number(root.dataset.vehicleSpeedMps ?? 0)) < 0.06', 8_000);
  await page.keyboard.up('Space');
}
