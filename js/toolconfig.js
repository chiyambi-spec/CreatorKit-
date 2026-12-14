const TONES = ['Professional', 'Educational', 'Entertaining', 'Curious', 'Storytelling', 'Persuasive'];
export const TOOLS = {
  ideas: {
    title: 'AI Idea Generator', noun: 'idea', plural: 'ideas', rows: 3,
    sub: 'Describe what you make and who it is for.',
    titleLabel: 'Idea title', bodyLabel: 'Description',
    fields: [
      ['niche', 'Your niche', 'text'],
      ['audience', 'Target audience', 'text'],
      ['platform', 'Platform', ['TikTok', 'Instagram', 'YouTube', 'Facebook']],
      ['category', 'Content category', 'text'],
      ['format', 'Content format', ['Short video', 'Long video', 'Carousel', 'Post', 'Story']]
    ],
    prompt: v => `Act as a content strategist. Give me 10 content ideas. Niche: ${v.niche}. Target audience: ${v.audience}. Platform: ${v.platform}. Category: ${v.category}. Format: ${v.format}. For each idea give: a suggested title, a 1-2 sentence description, the target audience, the recommended platform and the content format.`
  },
  hooks: {
    title: 'Hook Generator', noun: 'hook', plural: 'hooks', rows: 2,
    sub: 'Openers that make people stop scrolling.',
    titleLabel: 'Hook', bodyLabel: 'Notes (optional)',
    fields: [
      ['topic', 'Topic', 'text'],
      ['platform', 'Platform', ['TikTok', 'Instagram Reels', 'YouTube Shorts', 'YouTube video intro', 'General social media']],
      ['tone', 'Tone', TONES]
    ],
    prompt: v => `Write 10 attention-grabbing hooks for ${v.platform} about "${v.topic}". Tone: ${v.tone}. Keep each hook under 20 words and number them.`
  },
  scripts: {
    title: 'Script Builder', noun: 'script', plural: 'scripts', rows: 10,
    sub: 'Plan a full script, then keep your final version here.',
    titleLabel: 'Script title', bodyLabel: 'Script',
    fields: [
      ['topic', 'Topic', 'text'],
      ['platform', 'Platform', ['TikTok', 'Instagram Reels', 'YouTube Shorts', 'YouTube', 'Facebook']],
      ['duration', 'Video length', ['30 seconds', '60 seconds', '3 minutes', '5 minutes', '10 minutes']],
      ['tone', 'Tone', TONES],
      ['style', 'Content style', 'text'],
      ['audience', 'Target audience', 'text']
    ],
    prompt: v => `Write a ${v.duration} ${v.platform} script about "${v.topic}". Tone: ${v.tone}. Style: ${v.style}. Audience: ${v.audience}. Structure it with these parts: Opening hook, Introduction, Main content, Supporting talking points, Conclusion, Call to action.`
  }
};
