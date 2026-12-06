import type { Route } from './+types/home';

export function meta({}: Route.MetaArgs) {
  return [
    { title: 'Mastermind' },
    { name: 'description', content: 'Jouez une partie de Mastermind.' },
  ];
}

export { default } from '../presentation/pages/HomePage';

