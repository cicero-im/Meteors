'use client';

import * as React from 'react';
import type { TExcalidrawElement } from '@platejs/excalidraw';
import type { PlateElementProps } from 'platejs/react';
import { useExcalidrawElement } from '@platejs/excalidraw/react';
import { PlateElement, useReadOnly } from 'platejs/react';
import '@excalidraw/excalidraw/index.css';

function normalizeCollaborators(collaborators: any) {
  if (Array.isArray(collaborators)) return collaborators;
  if (collaborators instanceof Map) return Array.from(collaborators.values());
  if (collaborators && typeof collaborators === 'object') return Object.values(collaborators);
  return [];
}

export function ExcalidrawElement(props: PlateElementProps<TExcalidrawElement>) {
  const { children, element } = props;
  const readOnly = useReadOnly();

  // Build a sanitized copy — do NOT mutate `element` (may be readonly/frozen)
  const sanitizedElement = React.useMemo(() => {
  // cast to any to access nested data safely
  const data = (element.data as any) ?? {};
  const rawState = (data.state ?? data.appState) ?? {};

  const safeState = {
    ...rawState,
    collaborators: normalizeCollaborators(rawState?.collaborators),
  };

  return {
    ...element,
    data: {
      ...data,
      state: safeState,
    },
  };
}, [element]);

  const { Excalidraw, excalidrawProps } = useExcalidrawElement({
    element: sanitizedElement, // pass sanitized copy
  });

  return (
    <PlateElement {...props}>
      <div contentEditable={false}>
        <div className="mx-auto aspect-video h-[600px] w-[min(100%,600px)] overflow-hidden rounded-sm border">
          {Excalidraw && (
            <Excalidraw
              {...(excalidrawProps as any)}
              viewModeEnabled={readOnly}
            />
          )}
        </div>
      </div>
      {children}
    </PlateElement>
  );
}
