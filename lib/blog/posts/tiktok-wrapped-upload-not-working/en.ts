import type { PostContent } from '@/lib/blog/types'

export const content: PostContent = {
  title: 'TikTok Wrapped Upload Not Working? Fix ZIP and JSON Errors',
  description: 'Match the error in TTWrapper to the next step. Find the TikTok JSON inside your ZIP, recover from a file-reading error, or check why results are empty.',
  intro: 'If you already downloaded your TikTok data but TTWrapper stops when you select the file or click Analyze, start with the message on screen. Keep your original download so you can try it again without changing the contents.',
  blocks: [
    { type: 'p', text: 'Still waiting for the file, or has the download expired? Start with the [[/blog/tiktok-data-export-not-working-fixes:TikTok data export troubleshooting guide]]. If the file is already on your device, open the [[analyze:TTWrapper analyzer]] and follow the step for what you see.' },
    { type: 'h2', text: '“Please select a ZIP or JSON file”' },
    { type: 'p', text: 'Choose the downloaded ZIP itself or the TikTok export JSON inside it. If your device already extracted the ZIP, open the extracted folder and select the JSON file. For example, if it contains user_data_tiktok.json, choose that file instead of the folder. Changing the extension of a text file leaves its contents in the original format.' },
    { type: 'h2', text: '“JSON file not found in archive”' },
    { type: 'p', text: 'TTWrapper opened the ZIP but found no file ending in .json. Open the ZIP in your device’s file manager. If it contains only text files, use the [[/blog/how-to-download-analyze-tiktok-data:data download walkthrough]] to request a fresh JSON export. If it contains another ZIP, open that inner archive and look for the export JSON there. TTWrapper searches for JSON files in the ZIP you choose and does not unpack archives inside it.' },
    { type: 'h2', text: 'An archive or JSON error appears after clicking Analyze' },
    { type: 'p', text: 'If your device cannot open the ZIP either, download it again from TikTok if it is still available. If the ZIP opens, extract it and select the export JSON directly to see whether the archive was the problem. When TTWrapper finds more than one JSON in a ZIP, it prefers a path containing “user_data”. If you assembled the ZIP yourself, choosing the original export JSON directly avoids that automatic selection.' },
    { type: 'p', text: 'If the JSON itself still produces a parsing error, try a fresh, unedited copy of the export. If the error persists, [[contact:contact TTWrapper]] with the error text, your browser, and whether you selected the ZIP or the JSON. Keep the export and any screenshots containing account data private.' },
    { type: 'h2', text: 'The recap opens, but viewing stats are empty' },
    { type: 'p', text: 'A recap can render even when the file has no watch history that TTWrapper recognizes. For example, if the file you selected only contains profile information, the analyzer has no viewing records to count. Check that you chose the TikTok export JSON and included activity data in your request. The [[/blog/read-tiktok-watch-history-json:watch history JSON guide]] shows what viewing records look like. You can also open an [[example:example recap]] to see how viewing stats appear when they are available.' },
  ],
  faq: [],
}
