import { createContext } from 'react';

export const LeaveSectionContext = createContext<(leave: () => void) => void>(
  (leave) => leave(),
);
