export type AtmosphereMood = 'dawn' | 'mist' | 'slate' | 'ridge' | 'golden' | 'dusk';

export interface StoryChapter {
  id: string;
  roman: string;
  plateNumber: string;
  title: string;
  location: string;
  time: string;
  elevation: string;
  cameraMeta: string;
  caption: string;
  imageUrl: string;
  imageAlt: string;
  mood: AtmosphereMood;
  epigraph: string;
  paragraphs: string[];
}

export interface AlbumData {
  title: string;
  subtitle: string;
  author: string;
  editionLine: string;
  dedication: string;
  forewordHeading: string;
  forewordParagraphs: string[];
  backCoverSynopsis: string;
  coverImageUrl: string;
  coverImageAlt: string;
  chapters: StoryChapter[];
}

export const STORAGE_KEY = 'above-the-timberline-album-v1';

export const DEFAULT_ALBUM_DATA: AlbumData = {
  title: 'Above the Timberline',
  subtitle: 'Five chapters following the ridge trail through mist, stone, and quiet sky',
  author: 'Hannah Lindholm',
  editionLine: 'Autumn Field Monograph · 2026',
  dedication: 'For those who walk slowly enough to watch the weather change.',
  forewordHeading: 'Notes from the Crossing',
  forewordParagraphs: [
    'We left the coastal road before sunrise with a single roll of film for each day and no fixed hour to arrive. Below the pass, the autumn air smelled of wet cedar and iron water; by afternoon, the clouds had folded silently beneath our boots.',
    'This small album gathers five frames and the quiet thoughts kept beside them in a linen notebook. Turn the pages at your own pace—like the ridges outside, nothing here hurries.',
  ],
  backCoverSynopsis:
    'A quiet visual short story tracing a solitary autumn traverse from mossy cedar valleys across glacial streams, high above the moving cloud sea, until dusk returns along the granite rim.',
  coverImageUrl: '/src/assets/images/cover_timberline_ridge_1797746464730.jpg',
  coverImageAlt:
    'Misty alpine mountain ridge at blue-hour dawn with a stone cairn in the foreground and clouds drifting across conifer valleys',
  chapters: [
    {
      id: 'chapter-1',
      roman: 'I',
      plateNumber: 'Plate 01',
      title: 'Before the Valley Wakes',
      location: 'Cedar Hollow',
      time: '06:14',
      elevation: '1,240 m',
      cameraMeta: '35mm · f/2.8 · 1/125s · ISO 400',
      caption: 'Morning fog drifting between old-growth cedars along the lower switchbacks.',
      imageUrl: '/src/assets/images/ch1_valley_departure_1797746467906.jpg',
      imageAlt:
        'Narrow stone mountain trail winding through mossy cedar trees in soft white morning fog',
      mood: 'mist',
      epigraph: 'At dawn the forest keeps its own calendar, measured in drops falling from moss to fern.',
      paragraphs: [
        'The trail began as a narrow ribbon of damp earth stitched beneath cedars older than any map in my pack. A thin drift of cloud hung waist-high between the trunks, moving just slowly enough that I could hear it settle against the bark.',
        'Every footstep softened inside the pine needles. Looking back once toward the switchback below, the road had already disappeared behind silver light, as though the valley had quietly pulled a curtain across the world I left behind.',
        'Here, nothing asks for urgency. Only the steady rhythm of breath, the faint cool smell of slate after rain, and the pale opening overhead where the ridge waited.',
      ],
    },
    {
      id: 'chapter-2',
      roman: 'II',
      plateNumber: 'Plate 02',
      title: 'The Crossing at Slate Creek',
      location: 'North Basin',
      time: '09:42',
      elevation: '1,680 m',
      cameraMeta: '50mm · f/4 · 1/250s · ISO 200',
      caption: 'The weathered timber footbridge where glacial runoff meets the climbing path.',
      imageUrl: '/src/assets/images/ch2_stone_pass_1797746467668.jpg',
      imageAlt:
        'Weathered wooden footbridge arching over a clear glacial mountain stream beneath dark slate peaks and moving clouds',
      mood: 'slate',
      epigraph: 'Water remembers every high shoulder it crossed before turning clear over the stones.',
      paragraphs: [
        'By mid-morning the trees thinned into heather and tumbled stone. The valley opened all at once, revealing a dark shoulder of slate with low clouds sliding steadily over its crest like quiet ships.',
        'A single timber bridge spanned the glacial creek, silvered by years of frost and spray. I lingered at the center rail, watching the pale water braid around smooth river stones while shadows from the moving ceiling drifted up the scree.',
        'When I finally stepped off the far planks, the wind shifted cool and thin. The trees were gone now, and the long ascent into open weather had begun.',
      ],
    },
    {
      id: 'chapter-3',
      roman: 'III',
      plateNumber: 'Plate 03',
      title: 'Above the Cloud Line',
      location: 'High Saddle',
      time: '13:15',
      elevation: '2,380 m',
      cameraMeta: '28mm · f/8 · 1/500s · ISO 100',
      caption: 'Granite summits rising from an uninterrupted sea of sunlit afternoon clouds.',
      imageUrl: '/src/assets/images/ch3_ridge_clouds_1797746467827.jpg',
      imageAlt:
        'Black-and-white view from a high alpine ridge looking across a vast sea of sunlit clouds with a distant hiker silhouette',
      mood: 'ridge',
      epigraph: 'To stand above the weather is to realize how small our ordinary worries look from granite.',
      paragraphs: [
        'For an hour I climbed blind inside white vapor, guided only by the dark silhouettes of cairns placed decades ago. Then, without warning, the mist thinned beneath my knees and the sky broke open all at once.',
        'Below stretched a silent ocean of slow-moving cloud, pooling inside every ravine and cresting softly against the far granite peaks. No birds called, no cars hummed—only the crisp dry sweep of wind moving across the ridge grass.',
        'I finished the last frame on the black-and-white roll without checking the meter twice. Some moments belong more honestly to light and shadow than to color.',
      ],
    },
    {
      id: 'chapter-4',
      roman: 'IV',
      plateNumber: 'Plate 04',
      title: 'Light Through the Squall',
      location: 'Stone Refuge',
      time: '17:08',
      elevation: '2,040 m',
      cameraMeta: '35mm · f/5.6 · 1/320s · ISO 200',
      caption: 'Late-afternoon sun breaking beneath storm clouds above the weathered ridge shelter.',
      imageUrl: '/src/assets/images/ch4_golden_summit_1797746469042.jpg',
      imageAlt:
        'Golden late-afternoon light breaking through dark mountain clouds onto a weathered stone refuge hut in an alpine meadow',
      mood: 'golden',
      epigraph: 'The finest light almost always arrives right after you decide the sky has closed.',
      paragraphs: [
        'Late afternoon gathered heavy gray along the western crest, promising rain before dusk. I hurried down into the grassy hollow where a low stone refuge waited with its timber door bolted against the gusts.',
        'Just as I lifted my pack to the porch stones, a seam tore open inside the clouds. Amber light poured down the flank of the peak, illuminating trailing wisps of mist like pale lantern smoke across the meadow.',
        'It lasted scarcely six minutes before the clouds knitted back together. Yet sitting beside the cool stone wall with warm tea in hand, those quiet minutes felt wide enough to hold the entire journey.',
      ],
    },
    {
      id: 'chapter-5',
      roman: 'V',
      plateNumber: 'Plate 05',
      title: 'Where the Clouds Rest',
      location: 'East Overlook',
      time: '19:51',
      elevation: '1,920 m',
      cameraMeta: '50mm · f/2 · 1/30s · ISO 800',
      caption: 'Twilight settling over layered mountain silhouettes beneath a thin crescent moon.',
      imageUrl: '/src/assets/images/ch5_dusk_horizon_1797746468396.jpg',
      imageAlt:
        'Layered dark blue mountain silhouettes at twilight dusk with rose-amber cloud wisps and a thin crescent moon',
      mood: 'dusk',
      epigraph: 'Night does not erase the mountains; it simply lowers them into a gentler outline.',
      paragraphs: [
        'Before turning in, I walked twenty paces out to the eastern lip of the ridge. The wind had fallen quiet at last, and the clouds stretched thin and copper-edged along the horizon where the sun had slipped away.',
        'Each mountain range folded behind the next in cooler shades of slate and indigo until the furthest peak merged with the sky. Overhead, a delicate crescent moon hung steadier than a candle above the pass.',
        'Tomorrow the trail bends downward through familiar trees toward home. Tonight, though, the ridge sits unhurried between dusk and starlight—and that is plenty.',
      ],
    },
  ],
};

export function loadAlbumData(): AlbumData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_ALBUM_DATA;
    const parsed = JSON.parse(raw) as Partial<AlbumData>;
    if (!parsed || !Array.isArray(parsed.chapters) || parsed.chapters.length !== DEFAULT_ALBUM_DATA.chapters.length) {
      return DEFAULT_ALBUM_DATA;
    }
    return {
      ...DEFAULT_ALBUM_DATA,
      ...parsed,
      chapters: parsed.chapters.map((ch, idx) => ({
        ...DEFAULT_ALBUM_DATA.chapters[idx],
        ...ch,
      })),
    };
  } catch {
    return DEFAULT_ALBUM_DATA;
  }
}

export function saveAlbumData(data: AlbumData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota failures gracefully
  }
}

export function clearSavedAlbumData(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage failures
  }
}

/** Determine atmospheric background mood for the currently visible flipbook page index */
export function getMoodForPage(pageIndex: number, chapters: StoryChapter[]): AtmosphereMood {
  // 0: Cover (dawn)
  // 1-2: Inside cover / Foreword (dawn)
  // 3-4: Ch 1 (mist)
  // 5-6: Ch 2 (slate)
  // 7-8: Ch 3 (ridge)
  // 9-10: Ch 4 (golden)
  // 11-12: Ch 5 (dusk)
  // 13: Back cover (dusk)
  if (pageIndex <= 2) return 'dawn';
  if (pageIndex >= 13) return 'dusk';
  const chapterIndex = Math.min(chapters.length - 1, Math.max(0, Math.floor((pageIndex - 3) / 2)));
  return chapters[chapterIndex]?.mood ?? 'dawn';
}
