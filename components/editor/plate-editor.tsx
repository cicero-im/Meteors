'use client';

import * as React from 'react';

import type { Value } from 'platejs';
import { Plate, usePlateEditor } from 'platejs/react';
import { debounce } from 'lodash';

import { EditorKit } from '@/components/editor/editor-kit';
import { SettingsDialog } from '@/components/editor/settings-dialog';
import { Editor, EditorContainer } from '@/components/ui/editor';
import { getDefaultEditorValue } from '@/components/editor/default-value';

type PlateEditorProps = {
  editorId?: string;
  initialValue?: Value;
  onChange?: (value: Value) => void;
};

export function PlateEditor({
  editorId = 'plate',
  initialValue,
  onChange,
}: PlateEditorProps) {
  const fallbackValue = React.useMemo(() => getDefaultEditorValue(), []);
  const editorValue = initialValue ?? fallbackValue;

  // Debounced localStorage save
  const debouncedLocalSave = React.useRef(
    debounce((value: Value, id: string) => {
      try {
        localStorage.setItem(`editor-${id}`, JSON.stringify(value));
      } catch (error) {
        console.error('Failed to save to localStorage:', error);
      }
    }, 500) // Save to localStorage faster (500ms)
  ).current;

  const editor = usePlateEditor(
    {
      id: editorId,
      onChange: ({ value }) => {
        // Save to localStorage immediately (debounced)
        debouncedLocalSave(value, editorId);
        // Call parent onChange (for Supabase save)
        onChange?.(value);
      },
      plugins: EditorKit,
      value: editorValue,
    },
    [editorId]
  );

  // Cleanup debounce on unmount
  React.useEffect(() => {
    return () => {
      debouncedLocalSave.flush();
    };
  }, [debouncedLocalSave]);

  return (
    <Plate editor={editor}>
      <EditorContainer>
        <Editor variant="ai" />
      </EditorContainer>

      {/* <SettingsDialog /> */}
    </Plate>
  );
}