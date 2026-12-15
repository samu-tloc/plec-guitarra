import { VENUES, getAccessory, type RewardEvent } from '../../domain/gamification/tour';

export function rewardText(e: RewardEvent): string {
  switch (e.kind) {
    case 'venue':
      return `¡Has llegado a ${VENUES.find((v) => v.id === e.venueId)?.name ?? 'un local nuevo'}!`;
    case 'gift':
      return `Regalo para Plec: ${getAccessory(e.accessoryId)?.name.toLowerCase() ?? 'accesorio'}.`;
    case 'daily_goal':
      return `Objetivo de hoy cumplido: +${e.fans} fans y +${e.picks} púas.`;
    case 'streak':
      return `Racha de ${e.days} días: +${e.picks} púas.`;
    case 'challenge':
      return `¡Reto del día superado! +${e.fans} fans y +${e.picks} púas.`;
  }
}
