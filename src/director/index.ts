export interface Brief {
  idea: string;
  audience: string;
  platform: 'tiktok'|'reels'|'shorts'|'youtube'|'instagram';
  duration: number;
  aspect: '9:16'|'16:9'|'1:1';
  tone: 'educational'|'promo'|'explainer'|'comparison';
}

export function analyze(idea: string, duration = 60, aspect: Brief['aspect'] = '9:16'): Brief {
  const lower = idea.toLowerCase();
  const platform: Brief['platform'] =
    lower.includes('tiktok') ? 'tiktok' :
    lower.includes('reels') ? 'reels' :
    lower.includes('short') ? 'shorts' :
    lower.includes('youtube') ? 'youtube' : 'reels';
  const tone: Brief['tone'] =
    lower.includes('إعلان') || lower.includes('promo') ? 'promo' :
    lower.includes('مقارنة') || lower.includes('compare') ? 'comparison' :
    lower.includes('اشرح') || lower.includes('explain') ? 'explainer' : 'educational';
  return { idea, audience: 'general-arabic', platform, duration, aspect, tone };
}
