import { toast } from 'sonner';

interface ShareContentOptions {
  title: string;
  text: string;
  url?: string;
}

export async function shareContent({ title, text, url }: ShareContentOptions): Promise<boolean> {
  const origin = url ?? window.location.origin;
  const message = `${text}\n\n— YouMatter\n${origin}`;

  if (navigator.share) {
    try {
      const payload: ShareData = { title, text: message };
      if (navigator.canShare?.(payload) !== false) {
        await navigator.share(payload);
        return true;
      }
    } catch (error) {
      if ((error as Error).name === 'AbortError') return false;
    }
  }

  try {
    await navigator.clipboard.writeText(message);
    toast.success('Mesaj copiat în clipboard!');
    return true;
  } catch {
    toast.error('Nu am putut distribui mesajul. Încearcă din nou.');
    return false;
  }
}
