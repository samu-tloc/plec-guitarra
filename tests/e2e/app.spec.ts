import { expect, test, type Page } from '@playwright/test';

async function onboard(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Empezar' }).click();
  await page.getByRole('button', { name: 'Sí, es la mía' }).click();
  await page.getByRole('button', { name: 'De acuerdo' }).click();
  await page.getByRole('button', { name: 'Perfecto, nunca he tocado' }).click();
  await page.getByRole('button', { name: 'Elegir 10 minutos' }).click();
  await page.getByRole('button', { name: /Encantado/ }).click();
  await page.getByRole('button', { name: 'Empezar mi primera lección' }).click();
  await expect(page.getByRole('heading', { name: 'Conoce tu guitarra' })).toBeVisible();
}

test('todas las secciones cargan y todos los botones tienen nombre', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await onboard(page);
  for (const [path, title] of [
    ['/#/', /Bienvenido|Hora de ensayar/],
    ['/#/canciones', 'Canciones'],
    ['/#/entrenar', 'Entrenar'],
    ['/#/entrenar/afinador', 'Afinador'],
    ['/#/entrenar/metronomo', 'Metrónomo'],
    ['/#/entrenar/notas', 'Detector de notas'],
    ['/#/entrenar/acordes', 'Acordes'],
    ['/#/entrenar/prueba-audio', 'Prueba de audio con tu guitarra'],
    ['/#/progreso', 'Progreso'],
    ['/#/plec', 'Plec'],
    ['/#/perfil', 'Perfil y ajustes'],
    ['/#/canciones/song_original_001', /Paseo por las cuerdas/],
    ['/#/leccion/lesson_0001', 'Conoce tu guitarra'],
  ] as const) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
    for (const b of await page.getByRole('button').all()) {
      if (!(await b.isVisible())) continue;
      const name = (await b.getAttribute('aria-label')) ?? (await b.innerText());
      expect(name.trim().length, `botón sin nombre en ${path}`).toBeGreaterThan(0);
    }
    await page.screenshot({ path: `test-results/shots/${info.project.name}${path.replace(/[/#]+/g, '_')}.png`, fullPage: true });
  }
  expect(errors).toEqual([]);
});

test('el metrónomo arranca y se para', async ({ page }) => {
  await onboard(page);
  await page.goto('/#/entrenar/metronomo');
  await page.getByRole('button', { name: 'Empezar' }).click();
  await expect(page.locator('.beat-dot[data-on="true"]')).toHaveCount(1, { timeout: 3000 });
  await page.getByRole('button', { name: 'Parar' }).click();
  await expect(page.locator('.beat-dot[data-on="true"]')).toHaveCount(0);
});

test('micrófono simulado: el afinador reconoce una cuerda real del archivo', async ({ page }) => {
  await onboard(page);
  await page.goto('/#/entrenar/afinador');
  await page.getByRole('button', { name: 'Activar micrófono' }).click();
  await expect(page.getByText('Escuchando · nada se graba')).toBeVisible();
  // El archivo toca las seis cuerdas en bucle: alguna debe aparecer con su nombre.
  await expect(page.getByText(/Oigo (Mi|La|Re|Sol|Si)/)).toBeVisible({ timeout: 20_000 });
});

test('micrófono simulado: la prueba guiada reconoce las 6 cuerdas', async ({ page }, info) => {
  test.skip(info.project.name !== 'escritorio', 'basta con un proyecto');
  await onboard(page);
  await page.goto('/#/entrenar/prueba-audio');
  await page.getByRole('button', { name: 'Activar micrófono' }).click();
  await page.getByRole('button', { name: 'Empezar la prueba' }).click();
  await expect(page.getByRole('heading', { name: /Cuerda 6\.ª al aire/ })).toBeVisible({ timeout: 10_000 });
  await expect(page.getByText(/de 6 cuerdas reconocidas/)).toBeVisible({ timeout: 75_000 });
  const text = await page.locator('table').innerText();
  console.log(text);
  await page.screenshot({ path: 'test-results/shots/validacion.png', fullPage: true });
  await expect(page.getByText('6 de 6 cuerdas reconocidas', { exact: false })).toBeVisible();
});

test('micrófono simulado: la lección 1 verifica la primera nota por audio', async ({ page }, info) => {
  test.skip(info.project.name !== 'movil', 'basta con un proyecto');
  await onboard(page);
  await page.getByRole('button', { name: 'Empezar' }).click();
  await page.getByRole('button', { name: 'Entendido' }).click();
  await page.getByRole('radio', { name: /En el mástil/ }).click();
  await page.getByRole('button', { name: 'Comprobar' }).click();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByRole('button', { name: 'Entendido' }).click();
  await page.getByRole('radio', { name: /La más gruesa/ }).click();
  await page.getByRole('button', { name: 'Comprobar' }).click();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByRole('button', { name: 'Entendido' }).click();
  await page.getByRole('button', { name: 'Activar micrófono' }).click();
  await expect(page.getByText(/¡Te he oído!/)).toBeVisible({ timeout: 25_000 });
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(page.getByRole('heading', { name: '¡Muy bien!' })).toBeVisible();
  await page.getByText('Habilidades de esta lección').click();
  await expect(page.getByText('Verificada por audio')).toBeVisible();
  await page.screenshot({ path: `test-results/shots/leccion-superada.png`, fullPage: true });
  await page.screenshot({ path: 'test-results/shots/leccion-completada.png', fullPage: true });
});
