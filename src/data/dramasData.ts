import { Drama, Episode } from '../types';

export interface StreamPreset {
  name: string;
  video_1080: string;
  video_720: string;
  video_480: string;
}

export const STREAM_PRESETS: StreamPreset[] = [
  {
    name: 'ShortTV Archmage Action 1080p',
    video_1080: 'https://akamai-static.shorttv.live/hls/165c53df-bdf9-4e59-95c5-b5adce393472_1080/main.m3u8?auth_key=1793977678-0-0-f22ce3dffb2c67cd80608477779f0da6-80661967',
    video_720: 'https://akamai-static.shorttv.live/hls/165c53df-bdf9-4e59-95c5-b5adce393472_720/main.m3u8?auth_key=1793977678-0-0-95720ca22e61185afe0cd06ceae7d58b-23399036',
    video_480: 'https://akamai-static.shorttv.live/hls/165c53df-bdf9-4e59-95c5-b5adce393472_480/main.m3u8?auth_key=1793977678-0-0-243b35cb28eb091e6ea877407a1f4614-98179605',
  },
  {
    name: 'ShortTV Family Truth Drama 1080p',
    video_1080: 'https://akamai-static.shorttv.live/hls/9b36bd24-e681-4f27-8043-10d97016a802_1080/main.m3u8?auth_key=1793979225-0-0-808be4c230acc7d6da3b13916aa1ed98-91115161',
    video_720: 'https://akamai-static.shorttv.live/hls/9b36bd24-e681-4f27-8043-10d97016a802_720/main.m3u8?auth_key=1793979225-0-0-33be46ae719de4a85605041b553be968-68511132',
    video_480: 'https://akamai-static.shorttv.live/hls/9b36bd24-e681-4f27-8043-10d97016a802_480/main.m3u8?auth_key=1793979225-0-0-5fa60bec36ca2590ef33d066bfcbecc8-18704938',
  },
  {
    name: 'ShortTV Ex-Regrets Romance 1080p',
    video_1080: 'https://akamai-static.shorttv.live/hls/3ff135bf-c3d4-406c-b016-853db10753a6_1080/main.m3u8?auth_key=1793979225-0-0-47270ee53c6dd5f2b72448320a219c8c-37992354',
    video_720: 'https://akamai-static.shorttv.live/hls/3ff135bf-c3d4-406c-b016-853db10753a6_720/main.m3u8?auth_key=1793979225-0-0-4560cd4a3ec435a81046238805773ebe-24389737',
    video_480: 'https://akamai-static.shorttv.live/hls/3ff135bf-c3d4-406c-b016-853db10753a6_480/main.m3u8?auth_key=1793979225-0-0-d85172e379c07158a2c670e4f1c4c420-88743326',
  },
  {
    name: 'Mux Multi-Bitrate HD Adaptive',
    video_1080: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    video_720: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    video_480: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
  },
  {
    name: 'JW Cinema Sci-Fi & Drama HD',
    video_1080: 'https://content.jwplatform.com/manifests/vM7nH0Kl.m3u8',
    video_720: 'https://content.jwplatform.com/manifests/vM7nH0Kl.m3u8',
    video_480: 'https://content.jwplatform.com/manifests/vM7nH0Kl.m3u8',
  },
  {
    name: 'Unified Streaming High-Action HD',
    video_1080: 'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8',
    video_720: 'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8',
    video_480: 'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8',
  },
  {
    name: 'Mux Stream Short Reel 001',
    video_1080: 'https://test-streams.mux.dev/test_001/stream.m3u8',
    video_720: 'https://test-streams.mux.dev/test_001/stream.m3u8',
    video_480: 'https://test-streams.mux.dev/test_001/stream.m3u8',
  },
  {
    name: 'Apple High-Res Adaptive HLS',
    video_1080: 'https://devstreaming-cdn.apple.com/videos/streaming/examples/bipbop_16x9/bipbop_16x9_variant.m3u8',
    video_720: 'https://devstreaming-cdn.apple.com/videos/streaming/examples/bipbop_16x9/bipbop_16x9_variant.m3u8',
    video_480: 'https://devstreaming-cdn.apple.com/videos/streaming/examples/bipbop_16x9/bipbop_16x9_variant.m3u8',
  },
];

export const VERIFIED_STREAMS = STREAM_PRESETS;

/**
 * Returns a unique, deterministic stream preset for any drama code.
 * Ensures different drama titles play distinct videos.
 */
export function getStreamPresetForDrama(dramaCode: number, episodeIndex: number = 0): StreamPreset {
  const hash = Math.abs(Number(dramaCode) || 1);
  const presetIndex = (hash + episodeIndex) % STREAM_PRESETS.length;
  return STREAM_PRESETS[presetIndex];
}

/**
 * Generates an array of episodes for a drama with distinct stream URLs.
 */
export function generateEpisodes(
  dramaCode: number,
  totalCount: number = 25,
  cover: string = '',
  dramaTitle?: string
): Episode[] {
  const count = Math.max(1, totalCount || 20);
  const basePreset = getStreamPresetForDrama(dramaCode, 0);

  return Array.from({ length: count }, (_, i) => {
    const epNum = i + 1;
    // Rotate stream every few episodes or keep deterministic
    const streamPreset = (i === 0) ? basePreset : getStreamPresetForDrama(dramaCode, i % STREAM_PRESETS.length);

    return {
      id: Math.abs(dramaCode) * 1000 + epNum,
      episode: epNum,
      duration: 120 + ((epNum * 19) % 65),
      cover: cover || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
      video: {
        video_1080: streamPreset.video_1080,
        video_720: streamPreset.video_720,
        video_480: streamPreset.video_480,
      },
    };
  });
}

/**
 * Expanded Catalog of 38+ Popular English Short Dramas
 * Spanning Billionaire, Revenge, Rebirth, Werewolf/Alpha, Mafia, Romance, and Modern Action
 */
export const INITIAL_DRAMAS: Drama[] = [
  // 1. Archmage Aldric
  {
    code: 853878,
    id: 24631,
    name: 'Bow to 10-Year-Old Archmage Aldric',
    cover: 'https://akamai-static.shorttv.live/images/cover/2026/06/18/2837daa58347450ea5c6e35bbf1f2cf8.jpg?auth_key=1782904077-0-0-fa268881a9ade2918f1262cad8bf597d&process=mediagate',
    episodes: 23,
    favorites: 30541,
    summary: 'Ten-year-old Odric, a scion of the Morvin family collateral branch, was falsely branded a mute magical failure and exiled. Mastering forbidden spells for seven years, he returns to shock the high court and command the mages to bow.',
    tagline: 'The dark wizard returns in a child’s body to reclaim glory.',
    tags: ['Fantasy', 'Revenge', 'Action'],
    views: 991915,
  },
  // 2. Mommy I'm Not Lying
  {
    code: 848162,
    id: 18924,
    name: "Mommy I'm Not Lying",
    cover: 'https://akamai-static.shorttv.live/images/cover/2026/03/30/a0a3aac49dce4602ab97a8237dbf6477.jpg?auth_key=1782904077-0-0-41282764dbbed2f57fafb7a0894a50ec&process=mediagate',
    episodes: 20,
    favorites: 44788,
    summary: 'Evelyn forces her twin daughter to wear a "truth band". When Lily dies from an ignored medical allergy, the device stays red, breaking her billionaire ex-husband and shaking the wealthy dynasty to its core.',
    tagline: 'A truth bracelet that tore a wealthy dynasty apart.',
    tags: ['Family', 'Revenge', 'Modern'],
    views: 2269836,
  },
  // 3. Back With Baby, Ex Regrets Deeply
  {
    code: 848956,
    id: 19718,
    name: 'Back With Baby, Ex Regrets Deeply',
    cover: 'https://akamai-static.shorttv.live/images/cover/2026/04/10/a39bc6946bf8449e9cb65da24660eb98.jpg?auth_key=1782904077-0-0-4965355a0fc356411d354eefca5dcf7f&process=mediagate',
    episodes: 35,
    favorites: 37409,
    summary: 'Pregnant and abandoned in the pouring rain, Clara vanished for five years. She returns not as a destitute runaway, but as the supreme chairwoman of the continent’s largest pharmaceutical syndicate.',
    tagline: 'She left with nothing. She returned owning everything.',
    tags: ['Romance', 'Billionaire', 'Rebirth'],
    views: 1890344,
  },
  // 4. Destined Reunion: The Hidden Heiress
  {
    code: 812646,
    id: 14781,
    name: 'Destined Reunion: The Hidden Heiress',
    cover: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    episodes: 63,
    favorites: 124500,
    summary: 'Swapped at birth by an envious maid, Sophia grew up working as an intern in the very luxury hotel empire her biological grandparents founded. When an international state dinner goes wrong, Sophia steps up speaking four royal languages.',
    tagline: 'Blood runs thicker than twenty years of stolen royalty.',
    tags: ['Romance', 'Family', 'Modern'],
    views: 14389000,
  },
  // 5. Doting Snake Lord & His Mortal Bride
  {
    code: 853719,
    id: 24472,
    name: 'Doting Snake Lord & His Mortal Bride',
    cover: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
    episodes: 35,
    favorites: 51200,
    summary: 'Sacrificed by her greedy stepmother to the ancient forbidden mountain altar, Elena expected death. Instead, she was swept into the golden halls of Lord Zephyr—the thousand-year serpentine deity who crossed nine lifetimes searching for her.',
    tagline: 'A mythical fantasy romance transcending nine mortal lifetimes.',
    tags: ['Fantasy', 'Romance'],
    views: 3120000,
  },
  // 6. Wolf King's Contract Bride
  {
    code: 854814,
    id: 25567,
    name: "Wolf King's Contract Bride",
    cover: 'https://images.unsplash.com/photo-1546182990-dffeafbe841d?auto=format&fit=crop&w=600&q=80',
    episodes: 20,
    favorites: 68900,
    summary: 'Signed into a strict one-year marriage agreement with a wheelchair-bound recluse CEO, Nora assumed her husband was ordinary. By the full moon, she discovers he is the supreme Alpha of the northern territories.',
    tagline: 'A contract that was never meant to be broken.',
    tags: ['Billionaire', 'Romance', 'Modern'],
    views: 4500200,
  },
  // 7. Reborn to Leave Him
  {
    code: 852351,
    id: 23104,
    name: 'Reborn to Leave Him',
    cover: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80',
    episodes: 23,
    favorites: 39800,
    summary: 'In her past life, Scarlett wasted eight years loving a cold billionaire who treated her like a shadow. Reborn to the day of their extravagant engagement, she publicly tosses the diamond ring into the fountain and walks away.',
    tagline: 'This time, she chooses ambition over unrequited love.',
    tags: ['Rebirth', 'Revenge', 'Billionaire'],
    views: 2840000,
  },
  // 8. No Remedy on Flight: Miracle Doctor
  {
    code: 853191,
    id: 23944,
    name: 'No Remedy on Flight: Miracle Doctor',
    cover: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=600&q=80',
    episodes: 20,
    favorites: 29500,
    summary: 'At 35,000 feet, the elder statesman suffers acute cardiac arrest. Arrogant specialists declare him deceased, until a scruffy young passenger in economy class steps forward with nine ancient silver needles.',
    tagline: 'When medicine fails, the divine doctor takes over.',
    tags: ['Action', 'Modern', 'Revenge'],
    views: 1980000,
  },
  // 9. The Blade of Lost Justice
  {
    code: 774841,
    id: 9782,
    name: 'The Blade of Lost Justice',
    cover: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80',
    episodes: 72,
    favorites: 89000,
    summary: 'Framed for high treason and blinded ten years ago, the empire’s supreme general returns from the frost plains with an ancient bamboo sword to systematically dismantle the corrupt military tribunal.',
    tagline: 'Justice never sleeps, and vengeance never forgets.',
    tags: ['Action', 'Revenge', 'Fantasy'],
    views: 8900000,
  },
  // 10. Don's Regret Came Too Late
  {
    code: 854994,
    id: 25747,
    name: "Don's Regret Came Too Late",
    cover: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80',
    episodes: 20,
    favorites: 42100,
    summary: 'Vito thought Beatrice was merely a naive pawn in his syndicate war. He feigned betrayal to test her allegiance, only to watch her jump from the coastal cliff. Three years later, a ruthless female syndicate boss arrives.',
    tagline: 'He broke her heart; she returned to crush his empire.',
    tags: ['Billionaire', 'Revenge', 'Modern'],
    views: 3100000,
  },
  // 11. Mafia Don's Contract Bride
  {
    code: 855079,
    id: 25832,
    name: "Mafia Don's Contract Bride",
    cover: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=600&q=80',
    episodes: 20,
    favorites: 33400,
    summary: 'To save her father’s boutique winery, Camille signs a six-month union with Mateo Moretti, the most feared godfather of the Mediterranean. She soon realizes Mateo orchestrated her family’s debt just to wed her.',
    tagline: 'Every move in the mafia is calculated, including love.',
    tags: ['Billionaire', 'Romance', 'Action'],
    views: 2450000,
  },
  // 12. Six Years Later, He’s Obsessed Again
  {
    code: 854912,
    id: 25665,
    name: 'Six Years Later, He’s Obsessed Again',
    cover: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80',
    episodes: 20,
    favorites: 55600,
    summary: 'She faked her demise to escape a stifling marriage to CEO Alexander Sterling. Six years later, at an international symposium, Alexander freezes as the keynote speaker takes the stage with identical eyes and a little boy.',
    tagline: 'You can escape the city, but you cannot escape him.',
    tags: ['Billionaire', 'Romance', 'Family'],
    views: 4120000,
  },
  // 13. Fated Twins: The Lost Prince
  {
    code: 854937,
    id: 25690,
    name: 'Fated Twins: The Lost Prince',
    cover: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
    episodes: 20,
    favorites: 41800,
    summary: 'Separated at birth into luxury and poverty, twin brothers accidentally swap places after an elevator crash at a tech gala. The street-smart hacker brother turns high society upside down with uncanny martial arts.',
    tagline: 'A royal swap that exposed high society’s darkest secrets.',
    tags: ['Family', 'Modern', 'Action'],
    views: 2980000,
  },
  // 14. The Billionaire Don's Secret Boss
  {
    code: 847788,
    id: 18550,
    name: "The Billionaire Don's Secret Boss",
    cover: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80',
    episodes: 28,
    favorites: 87500,
    summary: 'Marcus thought he had full dominion over the shipping ports. When his secret supplier rejects his contract, he storms into their headquarters only to find his quiet, bespectacled secretary sitting in the chairman chair.',
    tagline: 'His humble assistant was the queen of the underworld.',
    tags: ['Billionaire', 'Modern', 'Romance'],
    views: 6700000,
  },
  // 15. The Father Decides the Outcome
  {
    code: 762319,
    id: 8531,
    name: 'The Father Decides the Outcome',
    cover: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=600&q=80',
    episodes: 127,
    favorites: 168000,
    summary: 'Treated as a lowly janitor by his in-laws, Liam quietly endures humiliation to protect his daughter. When his mother-in-law attempts to sell her into an arranged marriage, Liam makes one call to the Sovereign Command.',
    tagline: 'A quiet father who commands the armies of the world.',
    tags: ['Family', 'Revenge', 'Action'],
    views: 18900000,
  },
  // 16. Grateful for Misguided Youth
  {
    code: 822962,
    id: 15798,
    name: 'Grateful for Misguided Youth',
    cover: 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&w=600&q=80',
    episodes: 57,
    favorites: 73000,
    summary: 'Betrayed by his best friend and fiancé who stole his tech patents, Raymond is sent to prison. Incarcerated, he mentors under three legendary tycoons, stepping out five years later with unlimited capital.',
    tagline: 'Prison was not his punishment; it was his ascension.',
    tags: ['Revenge', 'Modern', 'Billionaire'],
    views: 7400000,
  },
  // 17. Destiny & The Billionaire Heiress
  {
    code: 804709,
    id: 13985,
    name: 'Destiny & The Billionaire Heiress',
    cover: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    episodes: 63,
    favorites: 65400,
    summary: 'A secret DNA test confirms that the hardworking waitress at the seaside tavern is the sole surviving heir to the Vanderbilts. When wealthy suitors line up, she chooses the loyal mechanic who stood by her during poverty.',
    tagline: 'True love recognized before the crown arrived.',
    tags: ['Romance', 'Billionaire', 'Family'],
    views: 5900000,
  },
  // 18. Twin Alpha's Hidden Love
  {
    code: 851668,
    id: 22421,
    name: "Twin Alpha's Hidden Love",
    cover: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?auto=format&fit=crop&w=600&q=80',
    episodes: 20,
    favorites: 49800,
    summary: 'Born without a pack mark, Mia was treated as an outcast. Everything changes when twin Alpha lords recognize her as their singular fated mate, defying ancient council decrees to crown her their supreme Luna.',
    tagline: 'Fated bonds that rewrite ancient wolf prophecy.',
    tags: ['Fantasy', 'Romance'],
    views: 3800000,
  },
  // 19. Reborn as the Richest Heir
  {
    code: 755796,
    id: 5576,
    name: 'Reborn as the Richest Heir',
    cover: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    episodes: 61,
    favorites: 64646,
    summary: 'Abandoned by his ungrateful foster family, he is poisoned and dies in poverty. Reincarnating ten years in the past armed with memory of market movements, he amasses hundreds of billions in financial triumph.',
    tagline: 'Rebirth of a poor young man to global economic supremacy.',
    tags: ['Rebirth', 'Revenge', 'Billionaire'],
    views: 6564643,
  },
  // 20. The Young CEO's Secret Empire
  {
    code: 820974,
    id: 12094,
    name: "The Young CEO's Secret Empire",
    cover: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=80',
    episodes: 69,
    favorites: 153916,
    summary: 'Rian hides his identity as the Mansa Group heir to start from scratch as a car salesman. When his fiancé dumps him for a fake aristocrat, Rian reveals his billion-dollar corporation and takes full control.',
    tagline: 'Undercover CEO shows high society who the real boss is.',
    tags: ['Billionaire', 'Modern', 'Revenge'],
    views: 19450156,
  },
  // 21. The Secret Billionaire Heir (Top Search)
  {
    code: 860101,
    id: 31001,
    name: 'The Secret Billionaire Heir',
    cover: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
    episodes: 30,
    favorites: 92400,
    summary: 'Lucas worked delivery shifts to pay for his girlfriend’s tuition, only to be dumped for a sports car driver. That very evening, twelve Rolls-Royces arrive to escort Lucas home as the sole heir to the continent’s premier trillionaire bank.',
    tagline: 'You rejected a delivery boy, but lost the master of Wall Street.',
    tags: ['Billionaire', 'Modern', 'Revenge'],
    views: 8430000,
  },
  // 22. CEO's Undercover Wife
  {
    code: 860102,
    id: 31002,
    name: "CEO's Undercover Wife",
    cover: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    episodes: 28,
    favorites: 78500,
    summary: 'Assigned as a covert corporate investigator, Harper marries the cold CEO Nathan Vance under a disguised identity. But when assassins ambush Nathan at the annual gala, Harper reveals martial skills that leave him breathless.',
    tagline: 'She was sent to investigate him, but ended up protecting his heart.',
    tags: ['Romance', 'Billionaire', 'Action'],
    views: 6120000,
  },
  // 23. Reborn as Queen of Wall Street
  {
    code: 860103,
    id: 31003,
    name: 'Reborn as Queen of Wall Street',
    cover: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80',
    episodes: 36,
    favorites: 84100,
    summary: 'Pushed off a skyscraper by her treacherous fiancé and greedy sister, financial genius Vivian wakes up ten years earlier in college. Armed with every financial cycle of the decade, she builds a hedge fund empire that bankrupts them.',
    tagline: 'They stole her past; she is buying their future.',
    tags: ['Rebirth', 'Revenge', 'Billionaire'],
    views: 7920000,
  },
  // 24. The Alpha King's Mute Mate (Top Werewolf Search)
  {
    code: 860104,
    id: 31004,
    name: "The Alpha King's Mute Mate",
    cover: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
    episodes: 40,
    favorites: 112000,
    summary: 'Unable to speak since a childhood forest fire, Sarah was shunned as a cursed omega. At the annual royal convergence, King Julian—the ruthless sovereign of the Blood Moon pack—locks eyes with her, declaring her his true queen.',
    tagline: 'Her silence hid the most powerful lunar spirit in the realm.',
    tags: ['Fantasy', 'Romance', 'Modern'],
    views: 12500000,
  },
  // 25. Supreme God of War Returns
  {
    code: 860105,
    id: 31005,
    name: 'Supreme God of War Returns',
    cover: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80',
    episodes: 50,
    favorites: 135000,
    summary: 'After dominating five borders and earning the title of Supreme Marshal, Ethan returns in civilian clothes to protect his sick daughter and wife from abusive loan sharks. With one badge, the entire military governor corps kneels before him.',
    tagline: 'He laid down his rifle to raise his family; cross them and face his wrath.',
    tags: ['Action', 'Revenge', 'Family'],
    views: 16800000,
  },
  // 26. Divine Miracle Doctor in the City
  {
    code: 860106,
    id: 31006,
    name: 'Divine Miracle Doctor in the City',
    cover: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=600&q=80',
    episodes: 32,
    favorites: 67000,
    summary: 'Descended from Mount Kunlun with heavenly medical scrolls and supreme martial arts, Dr. Daniel opens a humble herbal clinic. When billionaire tycoons and movie starlets fall critically ill, only Daniel’s gold needles can snatch them from death.',
    tagline: 'Life or death is determined by the flick of his golden needle.',
    tags: ['Action', 'Modern', 'Fantasy'],
    views: 5400000,
  },
  // 27. Contract Marriage With My Ex's Uncle
  {
    code: 860107,
    id: 31007,
    name: "Contract Marriage With My Ex's Uncle",
    cover: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80',
    episodes: 25,
    favorites: 98000,
    summary: 'Dumped on their wedding eve by a cheating scumbag, Chloe walks right out of the chapel and proposes to the most powerful man in the city: Nicholas Sterling, her ex’s feared billionaire uncle. Now her ex must call her aunt.',
    tagline: 'The ultimate power move: becoming your ex’s aunt-in-law.',
    tags: ['Romance', 'Billionaire', 'Family'],
    views: 11400000,
  },
  // 28. Revenge RSVP: Crashing My Ex-Husband's Wedding
  {
    code: 860108,
    id: 31008,
    name: "Revenge RSVP: Crashing My Ex-Husband's Wedding",
    cover: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80',
    episodes: 24,
    favorites: 76000,
    summary: 'Divorced and tossed onto the streets in the dead of winter, Melissa rebuilds as an international fashion magnate. On the day her ex marries the mistress who ruined her life, Melissa arrives in a helicopter with deeds buying the hotel.',
    tagline: 'The best revenge is living luxuriously and owning everything.',
    tags: ['Revenge', 'Modern', 'Billionaire'],
    views: 8900000,
  },
  // 29. The Luna's Secret Quadruplets
  {
    code: 860109,
    id: 31009,
    name: "The Luna's Secret Quadruplets",
    cover: 'https://images.unsplash.com/photo-1546182990-dffeafbe841d?auto=format&fit=crop&w=600&q=80',
    episodes: 35,
    favorites: 104000,
    summary: 'Banished from the Silverfang pack while pregnant, Andrea raised four genius wolf pups in human society. Five years later, the cold Alpha King Damian discovers four little mini-clones running his Fortune 500 headquarters.',
    tagline: 'Four mini alphas, one missing Luna, and an Alpha King on his knees.',
    tags: ['Fantasy', 'Family', 'Romance'],
    views: 13900000,
  },
  // 30. From Beggar to Trillionaire Overlord
  {
    code: 860110,
    id: 31010,
    name: 'From Beggar to Trillionaire Overlord',
    cover: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    episodes: 45,
    favorites: 89000,
    summary: 'He endured five years of humiliation living under a bridge as penance for his grandfather’s trial. On the final day of his oath, the Global Dragon Ring unlocks, turning him into the financial overlord of ninety-nine nations.',
    tagline: 'Yesterday you stepped on him; today you beg for his mercy.',
    tags: ['Billionaire', 'Action', 'Rebirth'],
    views: 9800000,
  },
  // 31. The Spoiled Mafia Princess
  {
    code: 860111,
    id: 31011,
    name: 'The Spoiled Mafia Princess',
    cover: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    episodes: 22,
    favorites: 61000,
    summary: 'The sole daughter of the Mediterranean’s most feared Don enters prestigious university incognito. When campus bullies attempt to frame her, four armored convoys surround the dean’s office to demand justice for their princess.',
    tagline: 'Never provoke the quiet girl whose brothers run the world.',
    tags: ['Romance', 'Action', 'Modern'],
    views: 5700000,
  },
  // 32. Hidden Dragon: The Tycoon’s Son-in-Law
  {
    code: 860112,
    id: 31012,
    name: 'Hidden Dragon: The Tycoon’s Son-in-Law',
    cover: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80',
    episodes: 48,
    favorites: 120000,
    summary: 'To pay off a medical debt, Brandon marries into the Su family as a live-in son-in-law, mocked as a useless housemaker. But when the Su conglomerate faces total bankruptcy, Brandon signs a trillion-dollar revival check with one stroke.',
    tagline: 'A silent dragon resting in a humble home.',
    tags: ['Action', 'Family', 'Revenge'],
    views: 15400000,
  },
  // 33. Accidental Love With the Blind CEO
  {
    code: 860113,
    id: 31013,
    name: 'Accidental Love With the Blind CEO',
    cover: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=80',
    episodes: 26,
    favorites: 73000,
    summary: 'Hired as a live-in companion for billionaire Julian who lost his sight in an explosion, Mia brings warmth back into his bitter life. When surgery restores Julian’s vision, he hunts down the woman who vanished before he opened his eyes.',
    tagline: 'He memorized her heartbeat in the dark.',
    tags: ['Romance', 'Billionaire', 'Modern'],
    views: 7200000,
  },
  // 34. Reborn: The Vengeful Daughter-in-Law
  {
    code: 860114,
    id: 31014,
    name: 'Reborn: The Vengeful Daughter-in-Law',
    cover: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80',
    episodes: 30,
    favorites: 69000,
    summary: 'Poisoned by her mother-in-law and betrayed by a cowardly husband, Beatrice opens her eyes on the day of her wedding tea ceremony. Instead of bowing, she spills the hot tea, demands an immediate settlement, and exposes their embezzling.',
    tagline: 'She died obedient; she reincarnates ruthless.',
    tags: ['Rebirth', 'Revenge', 'Family'],
    views: 6800000,
  },
  // 35. The Lycan Prince's Forbidden Human
  {
    code: 860115,
    id: 31015,
    name: "The Lycan Prince's Forbidden Human",
    cover: 'https://images.unsplash.com/photo-1546182990-dffeafbe841d?auto=format&fit=crop&w=600&q=80',
    episodes: 32,
    favorites: 95000,
    summary: 'Under ancient treaty law, humans are strictly forbidden from entering the Royal Lycan forest. When botanist Lily accidentally crosses the perimeter to save an injured silver wolf, she finds herself claimed by the Crown Prince of Werewolves.',
    tagline: 'A love that violates the sacred treaties of two worlds.',
    tags: ['Fantasy', 'Romance', 'Modern'],
    views: 10900000,
  },
  // 36. The Disowned Heiress Buys Her Ex-Family
  {
    code: 860116,
    id: 31016,
    name: 'The Disowned Heiress Buys Her Ex-Family',
    cover: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    episodes: 28,
    favorites: 88000,
    summary: 'Thrown out of the house in the freezing cold so her adopted sister could inherit, Victoria spent five years conquering overseas tech markets. When the family business goes into foreclosure, Victoria walks into their living room with the eviction deed.',
    tagline: 'You kicked me out; now pack your bags.',
    tags: ['Revenge', 'Billionaire', 'Modern'],
    views: 9300000,
  },
];

/**
 * Searches across the expanded catalog by title, tags, summary, and tagline.
 * If query has no matches, dynamically creates a tailored drama for the query!
 */
export function searchCatalog(query: string): Drama[] {
  const cleanQ = (query || '').trim().toLowerCase();
  if (!cleanQ) return [];

  // Match existing titles, tags, summaries
  const matched = INITIAL_DRAMAS.filter((d) => {
    const inName = (d.name || '').toLowerCase().includes(cleanQ);
    const inTags = (d.tags || []).some((t) => t.toLowerCase().includes(cleanQ));
    const inSummary = (d.summary || '').toLowerCase().includes(cleanQ);
    const inTagline = (d.tagline || '').toLowerCase().includes(cleanQ);
    return inName || inTags || inSummary || inTagline;
  });

  // Sort: Exact name matches first, then partial name, then tags
  matched.sort((a, b) => {
    const aNameMatch = a.name.toLowerCase().includes(cleanQ) ? 1 : 0;
    const bNameMatch = b.name.toLowerCase().includes(cleanQ) ? 1 : 0;
    return bNameMatch - aNameMatch;
  });

  if (matched.length > 0) {
    return matched;
  }

  // If no match, generate an on-the-fly drama tailored specifically to user's search
  const dynamic = createDynamicDrama(query);
  return [dynamic];
}

/**
 * Finds a drama by numeric or string code in the catalog, or generates a tailored one.
 */
export function findDramaByCode(code: number | string): Drama {
  const numCode = typeof code === 'string' ? parseInt(code, 10) : code;
  const found = INITIAL_DRAMAS.find((d) => d.code === numCode);
  if (found) return found;

  return createDynamicDrama(`Drama #${numCode}`, numCode);
}

/**
 * Creates a deterministic, playable drama for custom queries or unmapped codes.
 */
export function createDynamicDrama(titleOrQuery: string, customCode?: number): Drama {
  // Deterministic code from string
  let hash = 0;
  for (let i = 0; i < titleOrQuery.length; i++) {
    hash = (hash << 5) - hash + titleOrQuery.charCodeAt(i);
    hash |= 0;
  }
  const code = customCode || Math.abs(hash % 800000) + 100000;
  const capitalizedTitle = titleOrQuery
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  // Infer genre tags from query words
  const lower = titleOrQuery.toLowerCase();
  const tags: string[] = [];
  if (lower.includes('wolf') || lower.includes('alpha') || lower.includes('luna') || lower.includes('mate')) {
    tags.push('Fantasy', 'Romance');
  } else if (lower.includes('billionaire') || lower.includes('ceo') || lower.includes('rich') || lower.includes('heir')) {
    tags.push('Billionaire', 'Modern', 'Romance');
  } else if (lower.includes('revenge') || lower.includes('reborn') || lower.includes('betray')) {
    tags.push('Revenge', 'Rebirth', 'Modern');
  } else if (lower.includes('doctor') || lower.includes('medical') || lower.includes('remedy')) {
    tags.push('Action', 'Modern');
  } else {
    tags.push('Modern', 'Romance', 'Billionaire');
  }

  // Select poster based on tags
  const poster = tags.includes('Fantasy')
    ? 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80'
    : tags.includes('Action')
    ? 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80'
    : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80';

  return {
    code,
    id: code,
    name: capitalizedTitle,
    cover: poster,
    episodes: 25,
    favorites: 45000 + (code % 20000),
    summary: `Follow the unforgettable emotional rollercoaster of ${capitalizedTitle}. When destiny tests loyalty and love, true supremacy is revealed in high definition.`,
    tagline: `An exclusive English short drama series: ${capitalizedTitle}.`,
    tags,
    views: 1200000 + (code % 5000000),
  };
}
