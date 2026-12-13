import { createContext, useContext } from 'react';

// True once the opening count has finished (or was skipped), so the home page
// can start its entrance at the right moment.
export const IntroContext = createContext(true);
export const useIntroDone = () => useContext(IntroContext);
