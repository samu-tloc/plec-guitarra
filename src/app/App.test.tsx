import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import { createIndexedDbRepositories } from '../services/storage/indexedDb';

let n = 0;

beforeEach(() => {
  window.location.hash = '';
});

async function onboard(user: ReturnType<typeof userEvent.setup>) {
  await user.click(await screen.findByRole('button', { name: 'Empezar' }));
  await user.click(screen.getByRole('button', { name: 'Sí, es la mía' }));
  await user.click(screen.getByRole('button', { name: 'De acuerdo' }));
  await user.click(screen.getByRole('button', { name: 'Perfecto, nunca he tocado' }));
  await user.click(screen.getByRole('radio', { name: '15 min' }));
  await user.click(screen.getByRole('button', { name: 'Elegir 15 minutos' }));
  await user.click(screen.getByRole('button', { name: /Encantado/ }));
  await user.click(screen.getByRole('button', { name: 'Empezar mi primera lección' }));
}

async function playLesson1(user: ReturnType<typeof userEvent.setup>) {
  await user.click(await screen.findByRole('button', { name: 'Empezar' }));
  await user.click(screen.getByRole('button', { name: 'Entendido' }));
  // Respuesta incorrecta primero: feedback amable y se puede reintentar.
  await user.click(screen.getByRole('radio', { name: /En el cuerpo/ }));
  await user.click(screen.getByRole('button', { name: 'Comprobar' }));
  expect(await screen.findByText(/No es esa, pero no pasa nada/)).toBeInTheDocument();
  await user.click(screen.getByRole('radio', { name: /En el mástil/ }));
  await user.click(screen.getByRole('button', { name: 'Comprobar' }));
  expect(await screen.findByText(/¡Correcto!/)).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Continuar' }));
  await user.click(screen.getByRole('button', { name: 'Entendido' }));
  await user.click(screen.getByRole('radio', { name: /La más gruesa/ }));
  await user.click(screen.getByRole('button', { name: 'Comprobar' }));
  await user.click(screen.getByRole('button', { name: 'Continuar' }));
  await user.click(screen.getByRole('button', { name: 'Entendido' }));
  // Sin micrófono en el entorno de pruebas: práctica guiada, claramente etiquetada.
  await user.click(screen.getByText('No puedo usar el micrófono ahora'));
  await user.click(screen.getByRole('button', { name: 'Lo he tocado (sin evaluar)' }));
}

describe('flujos principales', () => {
  it('bienvenida → primera lección → XP una sola vez → progreso guardado al reabrir', async () => {
    const user = userEvent.setup();
    const dbName = `app-test-${n++}`;
    const { unmount } = render(<App repos={createIndexedDbRepositories(dbName)} />);
    await onboard(user);

    expect(await screen.findByRole('heading', { name: 'Conoce tu guitarra' })).toBeInTheDocument();
    await playLesson1(user);

    expect(await screen.findByRole('heading', { name: '¡Muy bien!' })).toBeInTheDocument();
    // +10 fans y +10 púas la primera vez.
    expect(screen.getAllByText('+10')).toHaveLength(2);
    // La nota tocada sin micrófono cuenta como practicada, no verificada.
    expect(screen.getAllByText('Practicada (sin evaluar)').length).toBeGreaterThan(0);
    expect(screen.queryByText('Verificada por audio')).not.toBeInTheDocument();

    // Repetir la lección no da más fans (solo unas pocas púas de repaso).
    await user.click(screen.getByRole('button', { name: 'Seguir la gira' }));
    await user.click(await screen.findByRole('link', { name: /Lección 1: Conoce tu guitarra, completada/ }));
    await playLesson1(user);
    expect(await screen.findByRole('heading', { name: '¡Otra más!' })).toBeInTheDocument();
    expect(screen.getByText('+0')).toBeInTheDocument();
    expect(screen.getByText('+3')).toBeInTheDocument();
    // Con solo la lección 1 hecha, el reto del día es repasarla: se supera aquí (+10 púas).
    expect(screen.getByText(/Reto del día superado/)).toBeInTheDocument();
    unmount();

    // «Cerrar y abrir» la app: el progreso sigue ahí.
    window.location.hash = '';
    render(<App repos={createIndexedDbRepositories(dbName)} />);
    const nav = await screen.findByRole('navigation', { name: 'Secciones principales' });
    expect(within(nav).getByRole('link', { name: /Gira/ })).toBeInTheDocument();
    expect(await screen.findByLabelText('23 púas')).toBeInTheDocument();
    expect(screen.getByText('20')).toBeInTheDocument(); // fans en la tarjeta del próximo local (10 + 10 del reto)
    expect(screen.getByRole('link', { name: /Seguir la gira/ })).toBeInTheDocument();
    expect(screen.getByText(/de 15 min/)).toBeInTheDocument();
  });

  it('navega por todas las secciones', async () => {
    const user = userEvent.setup();
    render(<App repos={createIndexedDbRepositories(`app-test-${n++}`)} />);
    await onboard(user);
    await screen.findByRole('heading', { name: 'Conoce tu guitarra' });
    const nav = screen.getByRole('navigation', { name: 'Secciones principales' });
    for (const [link, heading] of [
      ['Canciones', 'Canciones'],
      ['Entrenar', 'Entrenar'],
      ['Progreso', 'Progreso'],
      ['Plec', 'Plec'],
      ['Gira', /Bienvenido|Hora de ensayar/],
    ] as const) {
      await user.click(within(nav).getByRole('link', { name: new RegExp(link) }));
      expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
    }
    await user.click(screen.getByRole('link', { name: 'Ajustes y copia de seguridad' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Perfil y ajustes' })).toBeInTheDocument();
  });

  it('cambia el objetivo diario desde el perfil y bloquea piezas no desbloqueadas', async () => {
    const user = userEvent.setup();
    render(<App repos={createIndexedDbRepositories(`app-test-${n++}`)} />);
    await onboard(user);
    window.location.hash = '#/perfil';
    await user.click(await screen.findByRole('radio', { name: '5 min' }));
    window.location.hash = '#/';
    expect(await screen.findByText(/de 5 min/)).toBeInTheDocument();
    window.location.hash = '#/canciones';
    expect(await screen.findByLabelText('Paseo por las cuerdas, bloqueada')).toBeInTheDocument();
  });
});
