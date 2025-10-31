'use client';

import * as React from 'react';
import type { Value } from 'platejs';
import { Plate, usePlateEditor } from 'platejs/react';
import { debounce } from 'lodash';

import { EditorKit } from '@/components/editor/editor-kit';
import { Editor, EditorContainer } from '@/components/ui/editor';
import { getDefaultEditorValue } from '@/components/editor/default-value';

type PlateEditorProps = {
  editorId?: string;
  initialValue?: Value;
  onChange?: (value: Value) => void; // this triggers DB update
};

export function PlateEditor({
  editorId = 'plate',
  initialValue,
  onChange,
}: PlateEditorProps) {
  const fallbackValue = React.useMemo(() => getDefaultEditorValue(), []);
  const editorValue = initialValue ?? fallbackValue;

  // 3s debounce for local storage
  const debouncedLocalSave = React.useRef(
    debounce((value: Value, id: string) => {
      try {
        localStorage.setItem(`editor-${id}`, JSON.stringify(value));
        console.log('💾 Saved locally');
      } catch (error) {
        console.error('Local save failed:', error);
      }
    }, 3000)
  ).current;

  // 10s debounce for DB update
  const debouncedDbSave = React.useRef(
    debounce((value: Value) => {
      console.log('🌐 Triggering DB update...');
      onChange?.(value); // call parent handler (DB save)
    }, 10000)
  ).current;

  const editor = usePlateEditor(
    {
      id: editorId,
      value: editorValue,
      plugins: EditorKit,
      // handle all changes here
    },
    [editorId]
  );

  React.useEffect(() => {
    return () => {
      debouncedLocalSave.flush();
      debouncedDbSave.flush();
    };
  }, [debouncedLocalSave, debouncedDbSave]);

  return (
    <Plate editor={editor} onChange={(value) => {
      // Ensure value is an array of elements
  const jsonValue = Array.isArray(value)
    ? value
    : value?.editor?.children || [];

  // Clean deep clone to avoid circular refs
  const safeValue = JSON.parse(JSON.stringify(jsonValue));
        debouncedLocalSave(safeValue, editorId);
        debouncedDbSave(safeValue);
      }}>
      <EditorContainer>
        <Editor variant="default" />
      </EditorContainer>
    </Plate>
  );
}
