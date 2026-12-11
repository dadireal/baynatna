export type Category = 'apps' | 'chat' | 'games' | 'memories' | 'prefs';
export interface Question { id: string; category: Category; text: string; options: [string, string, string, string]; }
export interface Settings { timer: 0 | 15 | 30; leaderboard: boolean; expiresInDays: number; allowReplay: boolean; }
export const CATEGORY_QUOTA: Record<Category, number> = { apps: 3, chat: 2, games: 2, memories: 2, prefs: 1 };
