import type { Sermon } from '@/lib/data/types';

// What an admin copies into claude.ai to get a summary draft: these
// instructions, the sermon details, then the transcript. Claude's answer is
// pasted back into the summary box and reviewed before publishing.

const INSTRUCTIONS = `Please help the Authentic Men fellowship of Dominion City Church, Akwa Ibom, Nigeria, turn our pastor's preached message into a written teaching for the fellowship website.

Below is an automatic transcript of a sermon recorded in church. Write a faithful written recap of the message for men who could not attend.

Faithfulness comes first:
- Only say what the preacher actually taught. Do not add doctrine, points, stories, or scriptures he did not use.
- Leave out greetings, announcements, offering, song ministration, altar calls and extended prayer sessions unless they carry the teaching.
- The transcript is machine-generated and may mishear names, Nigerian expressions, or scripture references. Correct an obvious mishearing only when the intended word is clear from context; otherwise leave it out rather than guess.
- Keep a few of the preacher's own memorable lines as short direct quotes where they capture the message.

Shape of the summary (markdown):
- Open with one short paragraph stating the heart of the message.
- Then the main points in the order he preached them, each as a short **bold lead-in** followed by a paragraph. Mention the scriptures he used for each point.
- Close with a short **For the week** paragraph of practical application for men, drawn from what he said.
- Aim for 450 to 800 words. Plain, warm, sentence case. No title heading.

Reply with only the summary in a single markdown code block so it can be copied straight into our website. After the code block, suggest one short title for the message on its own line.`;

export function claudePrompt(sermon: Pick<Sermon, 'title' | 'speaker' | 'preached_on' | 'transcript'>) {
  const details = [
    `Working title: ${sermon.title}`,
    sermon.speaker ? `Preacher: ${sermon.speaker}` : null,
    `Preached on: ${sermon.preached_on}`,
  ].filter(Boolean).join('\n');
  return `${INSTRUCTIONS}\n\n${details}\n\n<transcript>\n${sermon.transcript ?? ''}\n</transcript>`;
}
