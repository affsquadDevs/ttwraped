import type { PostContent } from '@/lib/blog/types'

export const content: PostContent = {
  title: 'How to Find TikTok Trends by Country with TTWrapper',
  description: 'Learn how to filter TikTok hashtag charts by country and time period in TTWrapper, then use data from TikTok’s official Discovery API to research a video idea.',
  intro: 'Say you make weeknight cooking videos for a UK audience. A hashtag near the top of the US chart might be fun to watch, but it may have little to do with what your viewers cook. We built [[/trends:TTWrapper’s TikTok Trends tool]] so you can start with the market you care about and open the results on TikTok to see what people are actually making.',
  blocks: [
    { type: 'h2', text: 'What you’ll find in the tool' },
    { type: 'ul', items: [
      'Hashtags shows ranked tags with view and post counts where TikTok supplies them. Select a row to open the hashtag page on TikTok.',
      'Music is designed to show ranked tracks from TikTok’s Commercial Music Library, with artist names where available. Rows open a TikTok search for the track.',
      'Search topics is designed to show search phrases TikTok surfaces in a single list. Select a phrase to see the TikTok search results.',
      'Content ideas is designed to show related searches based on a trending topic chosen from TikTok’s list. When suggestions load, the tool shows the topic they were based on. For TikTok’s Content gap filter, open Creator Search Insights and choose Content gap there.',
    ] },
    { type: 'p', text: 'When we checked for this launch, Hashtags loaded in the tool. Music, Search topics and Content ideas routed readers to TikTok. If a feed is unavailable, use the link shown in that tab to continue there.' },
    { type: 'h2', text: 'How the filters work' },
    { type: 'ul', items: [
      'Country selects the market for the Hashtags and Music charts. The tool starts on Hashtags with United States selected. Pick the country you want to research, which may be different from where you live.',
      'Time period selects the chart window for Hashtags and Music. Choose Last 24 hours for a shorter look, Last 7 days for the default view, or Last 30 days for a broader one.',
      'The text filter appears when a feed has results. It looks for the words you type in the names or subtitles already in that list, including artist names when shown. You can type a hashtag with or without the opening #. If nothing matches, clear the filter to see the full list again.',
    ] },
    { type: 'p', text: 'Search topics and Content ideas have no Country or Time period menus. Show more reveals additional rows from the current list when available.' },
    {
      type: 'figure',
      src: '/images/tiktok-trends-uk-hashtag-chart.jpg',
      width: 1128,
      height: 586,
      alt: 'TTWrapper’s Hashtags tab with United Kingdom and Last 7 days selected, an empty text filter, and ranked rows with views and posts.',
      caption: 'The UK seven-day hashtag chart before applying a text filter.',
    },
    { type: 'h2', text: 'Try it with a weeknight dinner video' },
    { type: 'ol', items: [
      'Start on Hashtags and choose United Kingdom and Last 7 days. Type “dinner” in the text filter. If the list comes up empty, try “food” or clear the filter and skim the chart.',
      'Clear the text filter and switch to Last 24 hours. Look for an overlap between the two charts, or a tag in the shorter list you want to investigate. The lists cover different windows, so a change in rank alone tells you little about growth.',
      'Open a relevant tag and look at a few videos on TikTok. If they keep returning to quick recipes but skip the cleanup, try filming a 15-minute dinner and showing what you wash afterward. That gives the viewer a reason to watch beyond the tag itself.',
    ] },
    {
      type: 'figure',
      src: '/images/tiktok-trends-uk-cooking-filter.jpg',
      width: 1120,
      height: 420,
      alt: 'The UK seven-day hashtag chart filtered by “cooking”, with one result, #cooking, at its original rank of 65.',
      caption: 'Typing “cooking” narrows the chart to matching hashtags and keeps their chart ranks.',
    },
    { type: 'h2', text: 'What the charts can tell you' },
    { type: 'p', text: 'TTWrapper displays the lists returned by TikTok’s Discovery API. The Updated time marks when TTWrapper prepared the results it’s showing. Results can be cached, and the timestamp gives no indication of when TikTok last counted the views or posts.' },
    { type: 'p', text: 'The charts cover the items TikTok returns for each feed. A missing tag can still have active videos on TikTok, and a high rank gives you no forecast for how your own post will perform. Use a chart to choose what to look at next, then use the videos and searches themselves to decide what you can add.' },
  ],
  faq: [],
}
