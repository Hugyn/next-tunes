import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import { searchReducer } from '../features/search/searchSlice';

/** Builds a store. Tests call this to get a fresh one each time. */
export function makeStore() {
  return configureStore({
    reducer: {
      search: searchReducer,
    },
  });
}

export const store = makeStore();

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];

// Typed versions of the react-redux hooks: components use these, never the plain ones.
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
