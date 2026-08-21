import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

export async function invokeFunction<T>(name: string, body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke(name, { body });
  if (!error) return data as T;
  if (error instanceof FunctionsHttpError) {
    let serverMessage = '';
    try {
      const payload = await error.context.json();
      serverMessage = payload.error || payload.message || '';
    } catch {}
    if (serverMessage) throw new Error(serverMessage);
  }
  throw new Error(error.message || 'The request could not be completed.');
}
