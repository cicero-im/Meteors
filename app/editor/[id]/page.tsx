import { notFound, redirect } from 'next/navigation';
import type { Value } from 'platejs';
import { normalizeNodeId } from 'platejs';

import { DocumentEditor } from '@/components/editor/document-editor';
import { getDefaultEditorValue } from '@/components/editor/default-value';
import { createClient } from '@/utils/supabase/server';

type EditorPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditorPage({
  params,
}: EditorPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: page, error } = await supabase
    .from('pages')
    .select('id, title, content, user_id')
    .eq('id', id)
    .single();

  if (error || !page) {
    notFound();
  }

  if (page.user_id !== user.id) {
    redirect('/dashboard');
  }

  const initialValue = resolveContent(page.content);
  const pageTitle = page.title ?? 'Untitled';

  return (
    <DocumentEditor initialValue={initialValue} pageId={page.id} title={pageTitle} />
  );
}

function resolveContent(rawContent: unknown): Value {
  if (rawContent && typeof rawContent === 'object') {
    const maybeNodes = (rawContent as { nodes?: unknown }).nodes;

    if (Array.isArray(maybeNodes)) {
      const clone = JSON.parse(JSON.stringify(maybeNodes)) as Value;
      return normalizeNodeId(clone);
    }
  }

  if (Array.isArray(rawContent)) {
    const clone = JSON.parse(JSON.stringify(rawContent)) as Value;
    return normalizeNodeId(clone);
  }

  return getDefaultEditorValue();
}