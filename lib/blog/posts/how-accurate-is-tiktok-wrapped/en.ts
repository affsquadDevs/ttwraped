import type { PostContent } from '@/lib/blog/types'

export const content: PostContent = {
  title: 'How Accurate Is TikTok Wrapped? Video Counts and Watch Time',
  description: 'TTWrapper counts watch history entries and estimates 30 seconds per video. See why four plays can show zero hours and how a 40-minute gap affects the result.',
  intro: 'You can check the video count in TTWrapper against your export, down to the last entry. The hours are a rough estimate. TTWrapper assigns 30 seconds to every watch history entry and rounds the total to the nearest whole hour. A quick swipe and a long replay carry the same weight.',
  blocks: [
    { type: 'h2', text: 'Four entries, three links and a 40-minute break' },
    { type: 'p', text: 'We ran this invented watch history through the [[analyze:TTWrapper analyzer]]. All four entries fall on the same morning. A, B and C stand for different video links. We used the same link for A both times.' },
    {
      type: 'table',
      headers: ['Time', 'Video', 'Until the next entry'],
      rows: [
        ['09:00:00', 'A', '5 seconds'],
        ['09:00:05', 'B', '40 minutes'],
        ['09:40:05', 'A', '15 seconds'],
        ['09:40:20', 'C', 'Unknown'],
      ],
    },
    { type: 'p', text: 'The result was 4 videos watched and 0 hours. Both appearances of A counted. Four entries at 30 seconds each give 120 seconds, or two minutes. Those two minutes round to zero hours on the card.' },
    { type: 'p', text: 'What happened after B? You might have put your phone down after a second, or let the clip loop while you made breakfast. Either way, the next entry would still say 09:40:05. And there’s no next entry to tell us when you stopped watching C.' },
    { type: 'h2', text: 'Why another recap can give you different hours' },
    { type: 'p', text: 'TikTok’s Data Portability documentation lists two fields for Watch History in its Data Types table. They are the date and the video landing page link. Neither tells you how many seconds you spent watching. Each tool has to decide what to do with that missing information.' },
    { type: 'ul', items: [
      'TTWrapper uses the entry count. Move the last two entries an hour later and the two-minute estimate stays the same.',
      'TTWrapped.com says in its Usage Guidelines that it estimates viewing time from the interval until the next video. The five seconds after A would matter in that approach.',
      'Wrapped for TikTok’s State of the Feed study counts intervals up to five minutes and ends a session at longer gaps. Applying that rule here leaves 5 + 15 = 20 seconds of qualifying gaps. The 40-minute break contributes nothing.',
    ] },
    { type: 'note', text: 'The 20 seconds illustrate the study’s published method. We tested the file in TTWrapper. Neither the 20 seconds nor the two minutes can tell us how long the person actually watched.' },
    { type: 'h2', text: 'Why one extra video can change the total by an hour' },
    { type: 'p', text: 'We also tried histories with entries one second apart. At 59 entries the estimate is 29 minutes and 30 seconds, which displays as 0 hours. At 60 entries it reaches 30 minutes and rounds up to 1 hour. At 120 entries it’s exactly 1 hour. The jump at 60 comes entirely from rounding.' },
    { type: 'h2', text: 'Check the number that looks wrong' },
    { type: 'ol', items: [
      'For videos, open Your Activity → Watch History → VideoList in the JSON file. Count entries, keeping repeated links. The [[/blog/read-tiktok-watch-history-json:watch history guide]] shows how to find the list.',
      'For coverage, check the earliest and latest dates against the period you had in mind. TTWrapper counts the whole list, even if it spans two years. A gap alone can’t tell you whether records are missing.',
      'For hours, divide the entry count by 120 and round to the nearest integer, rounding halves up. For example, 1,800 entries give 15 hours. If you averaged 10 seconds per entry instead, the same history would represent only 5 hours.',
      'For time spent in the app, compare the same dates in your phone’s screen time report. Reading comments or writing a message can add minutes there without adding a single watch history entry.',
    ] },
  ],
  faq: [
    { q: 'Does a repeated link prove I watched the video twice?', a: 'It shows that the link appears twice in your history. Both entries count, but neither proves you watched the whole video.' },
    { q: 'Is my peak hour the hour I spent the most time watching?', a: 'TTWrapper picks the hour of day with the most dated watch entries. Twenty quick swipes can beat five long videos even if the five took more time.' },
    { q: 'Does my Wrapped rank confirm my watch time?', a: 'TTWrapper uses the rounded hours to choose your rank. The rank inherits the same 30-second assumption, so it can’t independently confirm the estimate.' },
  ],
}
