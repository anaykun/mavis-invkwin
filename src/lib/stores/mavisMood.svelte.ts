export type MavisMood = 'wave' | 'cheer' | 'think' | 'sad';

class MavisMoodStore {
	mood = $state<MavisMood>('wave');
	message = $state<string | null>(null);

	set(mood: MavisMood, message?: string | null) {
		this.mood = mood;
		this.message = message ?? null;
	}

	reset() {
		this.mood = 'wave';
		this.message = null;
	}
}

export const mavisMood = new MavisMoodStore();
