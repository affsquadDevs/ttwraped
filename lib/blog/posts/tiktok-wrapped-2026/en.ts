import type { PostContent } from '@/lib/blog/types'

export const content: PostContent = {
  updated: '2026-12-30',
  title: 'TikTok Wrapped 2026: Where to Find Recap Your 2026',
  description:
    'Find TikTok’s official recap of your public posts, see when it’s available, and learn how to check videos watched and estimated watch time from your export.',
  intro:
    'Looking for the videos you posted? Tap “Recap Your 2026” in TikTok. If you want to see how many videos you watched, [[upload:analyze your TikTok data export]] instead.',
  blocks: [
    { type: 'h2', text: 'Where is the official TikTok recap?' },
    {
      type: 'p',
      text: 'According to [[tiktokRecap:TikTok’s December 17 announcement]], Recap Your 2026 is available from December 22, 2026 through January 6, 2027. It brings together your public posts from the year.',
    },
    {
      type: 'ol',
      items: [
        'Open TikTok and look for “Recap Your 2026” on the camera tab, in your For You feed or in search.',
        'Tap the button to review your posts. You can also give TikTok access to your camera roll if you want to include personal photos and videos.',
        'Edit the recap and review what it includes before you share it.',
      ],
    },
    { type: 'h2', text: 'What if I mostly watched videos?' },
    {
      type: 'p',
      text: 'If you rarely posted publicly, the in-app recap may have little to show. For a look at your viewing habits, [[home:TTWrapper’s free TikTok Wrapped tool]] uses the activity in your download. See a [[example:sample recap]] before requesting your file.',
    },
    {
      type: 'ol',
      items: [
        'In TikTok, open Profile → ☰ → Settings and privacy → Account → Download your data.',
        'Choose All data and the JSON format, then tap Request data. TikTok can take a few days to prepare the file.',
        'Return to Download data when it’s ready. Save the ZIP and [[upload:open it in the analyzer]]. You can also select the JSON file inside.',
      ],
    },
    { type: 'h2', text: 'How do I find my 2026 video count?' },
    {
      type: 'p',
      text: 'Look for 2026 in the activity breakdown by year. The headline total includes every watch history entry in the file, which can span several years. For example, 600 entries from 2025 and 900 from 2026 give you a total of 1,500.',
    },
    {
      type: 'p',
      text: 'TTWrapper estimates watch time using 30 seconds per entry. A quick swipe and a full video count equally. Peak hours and top searches also depend on which records TikTok included in your file.',
    },
    {
      type: 'p',
      text: 'Your export may contain private messages and searches. TTWrapper reads the file locally in your browser. Review your results before sharing and keep the original file private. [[/blog/is-it-safe-to-upload-tiktok-data-online:Read the privacy guide]].',
    },
  ],
  faq: [
    {
      q: 'Is TikTok Wrapped 2026 official?',
      a: 'TikTok calls its public-post recap “Recap Your 2026.” TTWrapper is an independent tool for exploring your viewing activity from a data export.',
    },
    {
      q: 'Can I check my viewing activity after January 6, 2027?',
      a: 'Yes. The deadline applies to TikTok’s in-app recap. You can request a data export later and analyze the watch history it contains.',
    },
    {
      q: 'Do I need to share my TikTok password?',
      a: 'No. Request the download in TikTok itself. TTWrapper is free and reads your ZIP or JSON file in your browser without a login.',
    },
  ],
}
